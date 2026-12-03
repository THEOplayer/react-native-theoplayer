package com.theoplayer

import android.annotation.SuppressLint
import android.util.Log
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.annotation.MainThread
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ThemedReactContext
import com.theoplayer.android.api.ads.wrapper.AdsApiWrapper
import com.theoplayer.android.api.cast.Cast
import com.theoplayer.android.api.error.THEOplayerException
import com.theoplayer.android.api.player.Player
import com.theoplayer.broadcast.EventBroadcastAdapter
import com.theoplayer.integration.Integration
import com.theoplayer.integration.IntegrationRegistration
import com.theoplayer.integration.PlayerFacadeAdsBridge
import com.theoplayer.presentation.PresentationManager
import com.theoplayer.source.SourceAdapter

private const val TAG = "ReactTHEOplayerView"

@SuppressLint("ViewConstructor")
class ReactTHEOplayerView(private val reactContext: ThemedReactContext) :
  FrameLayout(reactContext), LifecycleEventListener {

  // Set true to bypass ReactNative lifecycle, avoiding THEOplayerView being disposed by Fabric
  var bypassDropInstanceOnReactLifecycle = false
  val eventEmitter: PlayerEventEmitter =
    PlayerEventEmitter(reactContext.reactApplicationContext, this)
  val broadcast = EventBroadcastAdapter(this)
  var presentationManager: PresentationManager? = null
  var playerContext: ReactTHEOplayerContext? = null
  var isInitialized: Boolean = false
    private set
  private var config: PlayerConfigAdapter? = null
  private val tapDetector = PlayerViewTapDetector(
    ViewConfiguration.get(reactContext).scaledTouchSlop.toFloat(),
    ViewConfiguration.getLongPressTimeout().toLong()
  )

  /** Native source-specific Ads adapter and event sink. Use [player]'s Ads API for integration-owned state. */
  val adsApi: AdsApiWrapper
  internal val adBridge: PlayerFacadeAdsBridge

  val castApi: Cast?
    get() = playerContext?.playerView?.cast

  val player: Player?
    get() = playerContext?.player

  /**
   * Registers playback and advertising overrides on the player facade.
   *
   * Experimental API: subject to change or removal without notice.
   *
   * Enable `config.usePlayerFacade` before creating the player and wait until this view is initialized.
   * Only one integration can be registered at a time; close its registration before replacing it.
   *
   * @param integration The hooks and optional Ads API to use until registration closes.
   * @return The registration used to dispatch events, intercept native events, and unregister.
   * @throws IllegalStateException if the view is uninitialized, the facade is disabled or closed,
   * or another integration is already registered.
   */
  @MainThread
  fun registerIntegration(integration: Integration): IntegrationRegistration {
    val context = checkNotNull(playerContext) { "The player view has not been initialized." }
    return checkNotNull(context.playerFacade) {
      "Set config.usePlayerFacade to true at player creation before registering an integration."
    }.registerIntegration(integration)
  }

  init {
    reactContext.addLifecycleEventListener(this)
    adsApi = AdsApiWrapper()
    adBridge = PlayerFacadeAdsBridge(adsApi)
  }

  fun initialize(config: PlayerConfigAdapter) {
    if (BuildConfig.LOG_VIEW_EVENTS) {
      Log.d(TAG, "Initialize view")
    }
    if (isInitialized) {
      Log.w(TAG, "Already initialized view")
      return
    }
    this.config = config
    if (!isAttachedToWindow && BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // The view is not attached to the window yet, postpone the initialization.
      return
    }
    isInitialized = true
    playerContext = ReactTHEOplayerContext.create(
      reactContext,
      config
    )
    playerContext?.apply {
      adBridge.initialize(player, imaIntegration, daiIntegration)
      val layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
      playerView.layoutParams = layoutParams
      (playerView.parent as? ViewGroup)?.removeView(playerView)
      addView(playerView, 0, layoutParams)
      measureAndLayoutPlayerView()
      presentationManager = PresentationManager(
        this,
        reactContext,
        eventEmitter
      )
      eventEmitter.preparePlayer(player)
    }
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (!isInitialized && BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      config?.let { initialize(it) }
    }
    measureAndLayoutPlayerView()
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    measureAndLayoutPlayerView()
  }

  private fun measureAndLayoutPlayerView() {
    val playerView = playerContext?.playerView ?: return
    if (width == 0 || height == 0) return
    if (playerView.width == width && playerView.height == height) return

    playerView.measure(
      View.MeasureSpec.makeMeasureSpec(width, View.MeasureSpec.EXACTLY),
      View.MeasureSpec.makeMeasureSpec(height, View.MeasureSpec.EXACTLY)
    )
    playerView.layout(0, 0, width, height)
  }

  /**
   * Lets children, such as THEOads overlays, handle the touch first, and reports taps on the player view to JS.
   * React Native does not deliver JS touch events for touches on this native view. Claims `ACTION_DOWN` when no
   * child does, so the matching `ACTION_UP` is delivered here as well.
   */
  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    val handled = super.dispatchTouchEvent(event)
    for (i in 0 until event.historySize) {
      tapDetector.onTouchEvent(MotionEvent.ACTION_MOVE, event.getHistoricalX(i), event.getHistoricalY(i), event.getHistoricalEventTime(i))
    }
    if (tapDetector.onTouchEvent(event.actionMasked, event.x, event.y, event.eventTime)) {
      eventEmitter.emitViewTap()
    }
    return handled || event.actionMasked == MotionEvent.ACTION_DOWN
  }

  override fun setId(id: Int) {
    super.setId(id)
    eventEmitter.setViewId(id)
  }

  /**
   * Called when host activity receives pause event (e.g. {@link Activity#onPause}. Always called
   * for the most current activity.
   */
  override fun onHostPause() {
    if (BuildConfig.LOG_VIEW_EVENTS) {
      Log.d(TAG, "onHostPause")
    }
    playerContext?.onHostPause()
  }

  /**
   * Called either when the host activity receives a resume event (e.g. {@link Activity#onResume} or
   * if the native module that implements this is initialized while the host activity is already
   * resumed. Always called for the most current activity.
   */
  override fun onHostResume() {
    if (BuildConfig.LOG_VIEW_EVENTS) {
      Log.d(TAG, "onHostResume")
    }
    playerContext?.onHostResume()
  }

  /**
   * Called when host activity receives destroy event (e.g. {@link Activity#onDestroy}. Only called
   * for the last React activity to be destroyed.
   */
  override fun onHostDestroy() {
    if (BuildConfig.LOG_VIEW_EVENTS) {
      Log.d(TAG, "onHostDestroy")
    }
    releasePlayer()
  }

  fun releasePlayer() {
    if (BuildConfig.LOG_VIEW_EVENTS) {
      Log.d(TAG, "releasePlayer")
    }
    reactContext.removeLifecycleEventListener(this)
    adBridge.destroy()

    if (isInitialized) {
      eventEmitter.removeListeners(player)
      presentationManager?.destroy()
      playerContext?.destroy()
      isInitialized = false
    }
  }

  fun setSource(source: ReadableMap?) {
    try {
      val sourceDescription = SourceAdapter().parseSourceFromJS(source)
      adBridge.setSource(sourceDescription)
      player?.source = sourceDescription
    } catch (exception: THEOplayerException) {
      Log.e(TAG, exception.message ?: "")
      eventEmitter.emitError(exception)
    }
  }
}
