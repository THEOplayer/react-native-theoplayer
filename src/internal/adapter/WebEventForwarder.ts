import type {
  AdBreakEvent as NativeAdBreakEvent,
  AddTrackEvent,
  AdEvent as NativeAdEvent,
  EventDispatcher,
  CastStateChangeEvent,
  ChromecastErrorEvent,
  ChromelessPlayer,
  ContentProtectionErrorEvent as NativeContentProtectionErrorEvent,
  ContentProtectionSuccessEvent as NativeContentProtectionSuccessEvent,
  CurrentSourceChangeEvent as NativeCurrentSourceChangeEvent,
  DimensionChangeEvent as NativeDimensionChangeEvent,
  DurationChangeEvent as NativeDurationChangeEvent,
  ErrorEvent as NativeErrorEvent,
  Event as NativeEvent,
  MediaTrack as NativeMediaTrack,
  RateChangeEvent as NativeRateChangeEvent,
  ReadyStateChangeEvent as NativeReadyStateChangeEvent,
  RemoveTrackEvent,
  SeekedEvent as NativeSeekedEvent,
  SeekingEvent as NativeSeekingEvent,
  TextTrack as NativeTextTrack,
  TextTrackAddCueEvent as NativeTextTrackAddCueEvent,
  TextTrackEnterCueEvent as NativeTextTrackEnterCueEvent,
  TextTrackExitCueEvent as NativeTextTrackExitCueEvent,
  TextTrackRemoveCueEvent as NativeTextTrackRemoveCueEvent,
  TheoAdsEventsMap as NativeTheoAdsEventsMap,
  TheoLiveApiEventMap as NativeTheoLiveApiEventMap,
  TimeUpdateEvent as NativeTimeUpdateEvent,
  TrackChangeEvent,
  VolumeChangeEvent as NativeVolumeChangeEvent,
} from 'theoplayer';
import {
  AdEventType,
  CastState,
  MediaTrack,
  MediaTrackEventType,
  MediaTrackType,
  PlayerEventType,
  TextTrackEventType,
  TextTrackKind,
  TextTrackMode,
  TheoAdsEventType,
  TheoLiveEventType,
  TimeRange,
  TrackListEventType,
} from 'react-native-theoplayer';
import type { Ad } from '../../api/ads/Ad';
import type { AdBreak } from '../../api/ads/AdBreak';
import type { PlayerFacadeAdsEventMap as NativeAdsEventMap } from './web/PlayerFacadeTypes';
import type { THEOplayerWebAdapter } from './THEOplayerWebAdapter';
import { BaseEvent } from './event/BaseEvent';
import {
  DefaultAdEvent,
  DefaultAirplayStateChangeEvent,
  DefaultChromecastChangeEvent,
  DefaultChromecastErrorEvent,
  DefaultContentProtectionErrorEvent,
  DefaultContentProtectionSuccessEvent,
  DefaultCurrentSourceChangeEvent,
  DefaultDimensionChangeEvent,
  DefaultDurationChangeEvent,
  DefaultErrorEvent,
  DefaultLoadedMetadataEvent,
  DefaultMediaTrackEvent,
  DefaultMediaTrackListEvent,
  DefaultProgressEvent,
  DefaultRateChangeEvent,
  DefaultReadyStateChangeEvent,
  DefaultSeekedEvent,
  DefaultSeekingEvent,
  DefaultSegmentNotFoundEvent,
  DefaultTextTrackEvent,
  DefaultTextTrackListEvent,
  DefaultTheoAdsErrorEvent,
  DefaultTheoAdsEvent,
  DefaultTheoLiveDistributionEvent,
  DefaultTheoLiveDistributionLoadedEvent,
  DefaultTheoLiveEndpointLoadedEvent,
  DefaultTheoLiveEvent,
  DefaultTheoLiveIntentToFallbackEvent,
  DefaultTimeupdateEvent,
  DefaultVideoResizeEvent,
  DefaultVolumeChangeEvent,
} from './event/PlayerEvents';
import { fromNativeCue, fromNativeMediaTrack, fromNativeTextTrack } from './web/TrackUtils';

export class WebEventForwarder {
  private readonly _player: ChromelessPlayer;
  private readonly _facade: THEOplayerWebAdapter;
  private readonly _textTrackListeners = new Map<
    number,
    {
      track: NativeTextTrack;
      addcue: (event: NativeTextTrackAddCueEvent) => void;
      removecue: (event: NativeTextTrackRemoveCueEvent) => void;
      entercue: (event: NativeTextTrackEnterCueEvent) => void;
      exitcue: (event: NativeTextTrackExitCueEvent) => void;
    }
  >();
  private readonly _forwardedTextTrackCues = new Map<number, Set<number>>();
  private readonly _mediaTrackListeners = new Map<number, { track: NativeMediaTrack; listener: () => void }>();

  constructor(player: ChromelessPlayer, facade: THEOplayerWebAdapter) {
    this._player = player;
    this._facade = facade;
    this.addEventListeners();
  }

  private addEventListeners() {
    this._player.addEventListener('sourcechange', this.onSourceChange);
    this._player.addEventListener('currentsourcechange', this.onCurrentSourceChange);
    this._player.addEventListener('loadstart', this.onLoadStart);
    this._player.addEventListener('loadeddata', this.onLoadedData);
    this._player.addEventListener('loadedmetadata', this.onLoadedMetadata);
    this._player.addEventListener('error', this.onError);
    this._player.addEventListener('progress', this.onProgress);
    this._player.addEventListener('play', this.onPlay);
    this._player.addEventListener('canplay', this.onCanPlay);
    this._player.addEventListener('playing', this.onPlaying);
    this._player.addEventListener('pause', this.onPause);
    this._player.addEventListener('seeking', this.onSeeking);
    this._player.addEventListener('seeked', this.onSeeked);
    this._player.addEventListener('ended', this.onEnded);
    this._player.addEventListener('waiting', this.onWaiting);
    this._player.addEventListener('readystatechange', this.onReadyStateChanged);
    this._player.addEventListener('timeupdate', this.onTimeUpdate);
    this._player.addEventListener('durationchange', this.onDurationChange);
    this._player.addEventListener('ratechange', this.onPlaybackRateChange);
    this._player.addEventListener('segmentnotfound', this.onSegmentNotFound);
    this._player.addEventListener('volumechange', this.onVolumeChangeEvent);
    this._player.addEventListener('contentprotectionerror', this.onContentProtectionError);
    this._player.addEventListener('contentprotectionsuccess', this.onContentProtectionSuccess);
    this._player.addEventListener('dimensionchange', this.onDimensionChange);
    this._player.addEventListener('resize', this.onVideoResize);

    this._player.textTracks.addEventListener('addtrack', this.onAddTextTrack);
    this._player.textTracks.addEventListener('removetrack', this.onRemoveTextTrack);
    this._player.textTracks.addEventListener('change', this.onChangeTextTrack);

    this._player.audioTracks.addEventListener('addtrack', this.onAddAudioTrack);
    this._player.audioTracks.addEventListener('removetrack', this.onRemoveAudioTrack);
    this._player.audioTracks.addEventListener('change', this.onChangeAudioTrack);

    this._player.videoTracks.addEventListener('addtrack', this.onAddVideoTrack);
    this._player.videoTracks.addEventListener('removetrack', this.onRemoveVideoTrack);
    this._player.videoTracks.addEventListener('change', this.onChangeVideoTrack);

    this._player.cast?.chromecast?.addEventListener('statechange', this.onChromecastStateChange);
    this._player.cast?.chromecast?.addEventListener('error', this.onChromecastError);
    this._player.cast?.airplay?.addEventListener('statechange', this.onAirplayStateChange);

    (this._player.ads as EventDispatcher<NativeAdsEventMap> | undefined)?.addEventListener(FORWARDED_AD_EVENTS, this.onAdEvent);
    this._player.ads?.addEventListener(FORWARDED_ADBREAK_EVENTS, this.onAdBreakEvent);
    this._player.theoads?.addEventListener(FORWARDED_THEOADS_EVENTS, this.onTheoAdsEvent);
    this._player.theoLive?.addEventListener(FORWARDED_THEOLIVE_EVENTS, this.onTheoLiveEvent);
  }

  unload(): void {
    this.removeEventListeners();
  }

  private removeEventListeners() {
    this._player.removeEventListener('sourcechange', this.onSourceChange);
    this._player.removeEventListener('currentsourcechange', this.onCurrentSourceChange);
    this._player.removeEventListener('loadstart', this.onLoadStart);
    this._player.removeEventListener('loadeddata', this.onLoadedData);
    this._player.removeEventListener('loadedmetadata', this.onLoadedMetadata);
    this._player.removeEventListener('error', this.onError);
    this._player.removeEventListener('progress', this.onProgress);
    this._player.removeEventListener('canplay', this.onCanPlay);
    this._player.removeEventListener('play', this.onPlay);
    this._player.removeEventListener('playing', this.onPlaying);
    this._player.removeEventListener('pause', this.onPause);
    this._player.removeEventListener('seeking', this.onSeeking);
    this._player.removeEventListener('seeked', this.onSeeked);
    this._player.removeEventListener('ended', this.onEnded);
    this._player.removeEventListener('waiting', this.onWaiting);
    this._player.removeEventListener('readystatechange', this.onReadyStateChanged);
    this._player.removeEventListener('timeupdate', this.onTimeUpdate);
    this._player.removeEventListener('durationchange', this.onDurationChange);
    this._player.removeEventListener('ratechange', this.onPlaybackRateChange);
    this._player.removeEventListener('segmentnotfound', this.onSegmentNotFound);
    this._player.removeEventListener('volumechange', this.onVolumeChangeEvent);
    this._player.removeEventListener('contentprotectionerror', this.onContentProtectionError);
    this._player.removeEventListener('contentprotectionsuccess', this.onContentProtectionSuccess);
    this._player.removeEventListener('dimensionchange', this.onDimensionChange);
    this._player.removeEventListener('resize', this.onVideoResize);

    this._player.textTracks.removeEventListener('addtrack', this.onAddTextTrack);
    this._player.textTracks.removeEventListener('removetrack', this.onRemoveTextTrack);
    this._player.textTracks.removeEventListener('change', this.onChangeTextTrack);

    this._player.audioTracks.removeEventListener('addtrack', this.onAddAudioTrack);
    this._player.audioTracks.removeEventListener('removetrack', this.onRemoveAudioTrack);
    this._player.audioTracks.removeEventListener('change', this.onChangeAudioTrack);

    this._player.videoTracks.removeEventListener('addtrack', this.onAddVideoTrack);
    this._player.videoTracks.removeEventListener('removetrack', this.onRemoveVideoTrack);
    this._player.videoTracks.removeEventListener('change', this.onChangeVideoTrack);

    this._player.cast?.chromecast?.removeEventListener('statechange', this.onChromecastStateChange);
    this._player.cast?.chromecast?.removeEventListener('error', this.onChromecastError);
    this._player.cast?.airplay?.removeEventListener('statechange', this.onAirplayStateChange);

    (this._player.ads as EventDispatcher<NativeAdsEventMap> | undefined)?.removeEventListener(FORWARDED_AD_EVENTS, this.onAdEvent);
    this._player.ads?.removeEventListener(FORWARDED_ADBREAK_EVENTS, this.onAdBreakEvent);
    this._player.theoads?.removeEventListener(FORWARDED_THEOADS_EVENTS, this.onTheoAdsEvent);
    this._player.theoLive?.removeEventListener(FORWARDED_THEOLIVE_EVENTS, this.onTheoLiveEvent);

    for (const listeners of this._textTrackListeners.values()) {
      listeners.track.removeEventListener('addcue', listeners.addcue);
      listeners.track.removeEventListener('removecue', listeners.removecue);
      listeners.track.removeEventListener('entercue', listeners.entercue);
      listeners.track.removeEventListener('exitcue', listeners.exitcue);
    }
    this._textTrackListeners.clear();
    this._forwardedTextTrackCues.clear();

    for (const listeners of this._mediaTrackListeners.values()) {
      listeners.track.removeEventListener('activequalitychanged', listeners.listener);
    }
    this._mediaTrackListeners.clear();
  }

  private readonly onSourceChange = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.SOURCE_CHANGE));
  };

  private readonly onCurrentSourceChange = (event: NativeCurrentSourceChangeEvent) => {
    this._facade.dispatchEvent(new DefaultCurrentSourceChangeEvent(event.currentSource as any));
  };

  private readonly onLoadStart = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.LOAD_START));
  };

  private readonly onLoadedData = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.LOADED_DATA));
  };

  private readonly onLoadedMetadata = () => {
    this._facade.dispatchEvent(
      new DefaultLoadedMetadataEvent(
        this._player.textTracks.map((textTrack: NativeTextTrack) => fromNativeTextTrack(textTrack)),
        this._player.audioTracks.map((audioTrack: NativeMediaTrack) => fromNativeMediaTrack(audioTrack)),
        this._player.videoTracks.map((videoTrack: NativeMediaTrack) => fromNativeMediaTrack(videoTrack)),
        1e3 * this._player.duration,
        this._player.textTracks.find((track: NativeTextTrack) => track.mode === 'showing')?.uid,
        this._player.videoTracks.find((track: NativeMediaTrack) => track.enabled)?.uid,
        this._player.audioTracks.find((track: NativeMediaTrack) => track.enabled)?.uid,
      ),
    );
  };

  private readonly onError = (event: NativeErrorEvent) => {
    this._facade.dispatchEvent(
      new DefaultErrorEvent({
        errorCode: event.errorObject.code.toString(),
        errorMessage: event.errorObject.message,
      }),
    );
  };

  private readonly onContentProtectionError = (event: NativeContentProtectionErrorEvent) => {
    const { code, message: errorMessage, url, status, statusText, response, systemCode, keySystem } = event.errorObject;
    this._facade.dispatchEvent(
      new DefaultContentProtectionErrorEvent({
        errorCode: code.toString(),
        errorMessage,
        url,
        status,
        statusText,
        response,
        systemCode,
        ...(keySystem !== undefined && { keySystem }),
      }),
    );
  };

  private readonly onContentProtectionSuccess = (event: NativeContentProtectionSuccessEvent) => {
    this._facade.dispatchEvent(new DefaultContentProtectionSuccessEvent(event.keySystem));
  };

  private readonly onProgress = () => {
    this._facade.dispatchEvent(new DefaultProgressEvent(fromTimeRanges(this._player.seekable), fromTimeRanges(this._player.buffered)));
  };

  private readonly onCanPlay = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.CANPLAY));
  };

  private readonly onPlay = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.PLAY));
  };

  private readonly onPlaying = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.PLAYING));
  };

  private readonly onPause = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.PAUSE));
  };

  private readonly onSeeking = (event: NativeSeekingEvent) => {
    this._facade.dispatchEvent(new DefaultSeekingEvent(event.currentTime * 1e3));
  };

  private readonly onSeeked = (event: NativeSeekedEvent) => {
    this._facade.dispatchEvent(new DefaultSeekedEvent(event.currentTime * 1e3));
  };

  private readonly onEnded = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.ENDED));
  };

  private readonly onWaiting = () => {
    this._facade.dispatchEvent(new BaseEvent(PlayerEventType.WAITING));
  };

  private readonly onReadyStateChanged = (event: NativeReadyStateChangeEvent) => {
    this._facade.dispatchEvent(new DefaultReadyStateChangeEvent(event.readyState));
  };

  private readonly onTimeUpdate = (event: NativeTimeUpdateEvent) => {
    this._facade.dispatchEvent(new DefaultTimeupdateEvent(event.currentTime * 1e3, event.currentProgramDateTime?.getTime()));
  };

  private readonly onDurationChange = (event: NativeDurationChangeEvent) => {
    this._facade.dispatchEvent(new DefaultDurationChangeEvent(event.duration * 1e3));
  };

  private readonly onPlaybackRateChange = (event: NativeRateChangeEvent) => {
    this._facade.dispatchEvent(new DefaultRateChangeEvent(event.playbackRate));
  };

  private readonly onSegmentNotFound = () => {
    this._facade.dispatchEvent(new DefaultSegmentNotFoundEvent(0, 'Segment not found', -1));
  };

  private readonly onVolumeChangeEvent = (event: NativeVolumeChangeEvent) => {
    this._facade.dispatchEvent(new DefaultVolumeChangeEvent(event.volume, this._player.muted));
  };

  private readonly onDimensionChange = (event: NativeDimensionChangeEvent) => {
    this._facade.dispatchEvent(new DefaultDimensionChangeEvent(event.width, event.height));
  };

  private readonly onVideoResize = (_event: NativeEvent<'resize'>) => {
    this._facade.dispatchEvent(new DefaultVideoResizeEvent(this._player.videoWidth, this._player.videoHeight));
  };

  private readonly onAddTextTrack = (event: AddTrackEvent) => {
    const track = event.track as NativeTextTrack;
    if (track.kind === TextTrackKind.metadata) {
      track.mode = TextTrackMode.hidden;
    }
    const listeners = {
      track,
      addcue: this.onAddTextTrackCue(track),
      removecue: this.onRemoveTextTrackCue(track),
      entercue: this.onEnterTextTrackCue(track),
      exitcue: this.onExitTextTrackCue(track),
    };
    this._textTrackListeners.set(track.uid, listeners);
    const replayedCues = new Set<number>();
    track.cues?.forEach((cue) => replayedCues.add(cue.uid));
    this._forwardedTextTrackCues.set(track.uid, replayedCues);
    track.addEventListener('addcue', listeners.addcue);
    track.addEventListener('removecue', listeners.removecue);
    track.addEventListener('entercue', listeners.entercue);
    track.addEventListener('exitcue', listeners.exitcue);
    this._facade.dispatchEvent(new DefaultTextTrackListEvent(TrackListEventType.ADD_TRACK, fromNativeTextTrack(track)));
    track.cues?.forEach((cue) => {
      this._facade.dispatchEvent(new DefaultTextTrackEvent(TextTrackEventType.ADD_CUE, track.uid, fromNativeCue(cue)));
    });
  };

  private readonly onRemoveTextTrack = (event: RemoveTrackEvent) => {
    const track = event.track as NativeTextTrack;
    const listeners = this._textTrackListeners.get(track.uid);
    if (listeners) {
      track.removeEventListener('addcue', listeners.addcue);
      track.removeEventListener('removecue', listeners.removecue);
      track.removeEventListener('entercue', listeners.entercue);
      track.removeEventListener('exitcue', listeners.exitcue);
      this._textTrackListeners.delete(track.uid);
    }
    this._forwardedTextTrackCues.delete(track.uid);
    this._facade.dispatchEvent(new DefaultTextTrackListEvent(TrackListEventType.REMOVE_TRACK, fromNativeTextTrack(track)));
  };

  private readonly onChangeTextTrack = (event: TrackChangeEvent) => {
    this._facade.dispatchEvent(new DefaultTextTrackListEvent(TrackListEventType.CHANGE_TRACK, fromNativeTextTrack(event.track as NativeTextTrack)));
  };

  private readonly onAddAudioTrack = (event: AddTrackEvent) => {
    this.onAddMediaTrack(event, MediaTrackType.AUDIO);
  };

  private readonly onAddVideoTrack = (event: AddTrackEvent) => {
    this.onAddMediaTrack(event, MediaTrackType.VIDEO);
  };

  private readonly onAddMediaTrack = (event: AddTrackEvent, trackType: MediaTrackType) => {
    const track = event.track as NativeMediaTrack;
    const listener = this.onActiveQualityChanged(trackType, track);
    this._mediaTrackListeners.set(track.uid, { track, listener });
    track.addEventListener('activequalitychanged', listener);
    this._facade.dispatchEvent(new DefaultMediaTrackListEvent(TrackListEventType.ADD_TRACK, trackType, track as MediaTrack));
  };

  private readonly onRemoveAudioTrack = (event: RemoveTrackEvent) => {
    this.onRemoveMediaTrack(event, MediaTrackType.AUDIO);
  };

  private readonly onRemoveVideoTrack = (event: RemoveTrackEvent) => {
    this.onRemoveMediaTrack(event, MediaTrackType.VIDEO);
  };

  private readonly onRemoveMediaTrack = (event: RemoveTrackEvent, trackType: MediaTrackType) => {
    const track = event.track as NativeMediaTrack;
    const listeners = this._mediaTrackListeners.get(track.uid);
    if (listeners) {
      track.removeEventListener('activequalitychanged', listeners.listener);
      this._mediaTrackListeners.delete(track.uid);
    }
    this._facade.dispatchEvent(new DefaultMediaTrackListEvent(TrackListEventType.REMOVE_TRACK, trackType, track as MediaTrack));
  };

  private readonly onChangeAudioTrack = (event: TrackChangeEvent) => {
    this.onChangeMediaTrack(event, MediaTrackType.AUDIO);
  };

  private readonly onChangeVideoTrack = (event: TrackChangeEvent) => {
    this.onChangeMediaTrack(event, MediaTrackType.VIDEO);
  };

  private onChangeMediaTrack = (event: TrackChangeEvent, trackType: MediaTrackType) => {
    const track = event.track as NativeMediaTrack;
    this._facade.dispatchEvent(new DefaultMediaTrackListEvent(TrackListEventType.CHANGE_TRACK, trackType, track as MediaTrack));
  };

  private readonly onChromecastStateChange = (event: CastStateChangeEvent) => {
    this._facade.dispatchEvent(new DefaultChromecastChangeEvent(event.state as CastState));
  };

  private readonly onChromecastError = (event: ChromecastErrorEvent) => {
    this._facade.dispatchEvent(new DefaultChromecastErrorEvent(event.error));
  };

  private readonly onAirplayStateChange = (event: CastStateChangeEvent) => {
    this._facade.dispatchEvent(new DefaultAirplayStateChangeEvent(event.state as CastState));
  };

  private readonly onAdEvent = (event: ForwardedAdEvent) => {
    const castedEvent = event as NativeAdEvent<string>;
    this._facade.dispatchEvent(new DefaultAdEvent(event.type as AdEventType, castedEvent.ad as unknown as Ad));
  };

  private readonly onAdBreakEvent = (event: ForwardedAdBreakEvent) => {
    const castedEvent = event as NativeAdBreakEvent<string>;
    this._facade.dispatchEvent(new DefaultAdEvent(event.type as AdEventType, castedEvent.adBreak as unknown as AdBreak));
  };

  private readonly onTheoAdsEvent = (event: ForwardedTheoAdsEvent) => {
    if (event.type === TheoAdsEventType.INTERSTITIAL_ERROR) {
      const { message } = event as unknown as { message: string | undefined };
      this._facade.dispatchEvent(new DefaultTheoAdsErrorEvent(event.type as TheoAdsEventType, event.interstitial, message));
    } else {
      this._facade.dispatchEvent(new DefaultTheoAdsEvent(event.type as TheoAdsEventType, event.interstitial));
    }
  };

  private readonly onTheoLiveEvent = (event: ForwardedTheoLiveEvent) => {
    switch (event.type) {
      case TheoLiveEventType.DISTRIBUTION_LOAD_START:
      case TheoLiveEventType.DISTRIBUTION_OFFLINE:
        this._facade.dispatchEvent(new DefaultTheoLiveDistributionEvent(event.type as TheoLiveEventType, event.distributionId));
        break;
      case TheoLiveEventType.DISTRIBUTION_LOADED:
        this._facade.dispatchEvent(new DefaultTheoLiveDistributionLoadedEvent(event.type as TheoLiveEventType, event.distribution));
        break;
      case TheoLiveEventType.ENDPOINT_LOADED:
        this._facade.dispatchEvent(new DefaultTheoLiveEndpointLoadedEvent(event.type as TheoLiveEventType, event.endpoint));
        break;
      case TheoLiveEventType.INTENT_TO_FALLBACK:
        this._facade.dispatchEvent(
          new DefaultTheoLiveIntentToFallbackEvent(event.type as TheoLiveEventType, {
            errorCode: event.reason?.code?.toString() ?? '',
            errorMessage: event.reason?.message ?? '',
          }),
        );
        break;
      default:
        this._facade.dispatchEvent(new DefaultTheoLiveEvent(event.type as TheoLiveEventType));
        return;
    }
  };

  private readonly onAddTextTrackCue = (track: NativeTextTrack) => (event: NativeTextTrackAddCueEvent) => {
    const { cue } = event;
    if (cue) {
      const replayedCues = this._forwardedTextTrackCues.get(track.uid);
      if (replayedCues?.has(cue.uid)) {
        return;
      }
      this._facade.dispatchEvent(new DefaultTextTrackEvent(TextTrackEventType.ADD_CUE, track.uid, fromNativeCue(cue)));
    }
  };

  private readonly onRemoveTextTrackCue = (track: NativeTextTrack) => (event: NativeTextTrackRemoveCueEvent) => {
    const { cue } = event;
    if (cue) {
      const replayedCues = this._forwardedTextTrackCues.get(track.uid);
      if (replayedCues) {
        replayedCues.delete(cue.uid);
      }
      this._facade.dispatchEvent(new DefaultTextTrackEvent(TextTrackEventType.REMOVE_CUE, track.uid, fromNativeCue(cue)));
    }
  };

  private readonly onEnterTextTrackCue = (track: NativeTextTrack) => (event: NativeTextTrackEnterCueEvent) => {
    const { cue } = event;
    if (cue) {
      this._facade.dispatchEvent(new DefaultTextTrackEvent(TextTrackEventType.ENTER_CUE, track.uid, fromNativeCue(cue)));
    }
  };

  private readonly onExitTextTrackCue = (track: NativeTextTrack) => (event: NativeTextTrackExitCueEvent) => {
    const { cue } = event;
    if (cue) {
      this._facade.dispatchEvent(new DefaultTextTrackEvent(TextTrackEventType.EXIT_CUE, track.uid, fromNativeCue(cue)));
    }
  };

  private readonly onActiveQualityChanged = (trackType: MediaTrackType, track: NativeMediaTrack) => () => {
    const quality = track.activeQuality;
    this._facade.dispatchEvent(
      new DefaultMediaTrackEvent(MediaTrackEventType.ACTIVE_QUALITY_CHANGED, trackType, track.uid, quality ? [quality] : undefined),
    );
  };
}

const FORWARDED_AD_EVENTS = [
  AdEventType.AD_LOADED,
  AdEventType.ADD_AD,
  AdEventType.AD_BEGIN,
  AdEventType.AD_END,
  AdEventType.UPDATE_AD,
  AdEventType.AD_FIRST_QUARTILE,
  AdEventType.AD_MIDPOINT,
  AdEventType.AD_THIRD_QUARTILE,
  AdEventType.AD_SKIP,
  AdEventType.AD_IMPRESSION,
  AdEventType.AD_CLICKED,
  AdEventType.AD_ERROR,
  AdEventType.AD_METADATA,
  AdEventType.AD_BUFFERING,
] as const;
type ForwardedAdEvent = NativeAdsEventMap[(typeof FORWARDED_AD_EVENTS)[number]];

const FORWARDED_ADBREAK_EVENTS = [
  AdEventType.ADD_AD_BREAK,
  AdEventType.REMOVE_AD_BREAK,
  AdEventType.AD_BREAK_BEGIN,
  AdEventType.AD_BREAK_END,
  AdEventType.AD_BREAK_CHANGE,
  AdEventType.UPDATE_AD_BREAK,
] as const;
type ForwardedAdBreakEvent = NativeAdsEventMap[(typeof FORWARDED_ADBREAK_EVENTS)[number]];

const FORWARDED_THEOADS_EVENTS = [
  TheoAdsEventType.ADD_INTERSTITIAL,
  TheoAdsEventType.INTERSTITIAL_BEGIN,
  TheoAdsEventType.INTERSTITIAL_END,
  TheoAdsEventType.INTERSTITIAL_UPDATE,
  TheoAdsEventType.INTERSTITIAL_ERROR,
] as const;
type ForwardedTheoAdsEvent = NativeTheoAdsEventsMap[(typeof FORWARDED_THEOADS_EVENTS)[number]];

const FORWARDED_THEOLIVE_EVENTS = [
  TheoLiveEventType.DISTRIBUTION_LOAD_START,
  TheoLiveEventType.DISTRIBUTION_LOADED,
  TheoLiveEventType.DISTRIBUTION_OFFLINE,
  TheoLiveEventType.ENDPOINT_LOADED,
  TheoLiveEventType.INTENT_TO_FALLBACK,
] as const;
type ForwardedTheoLiveEvent = NativeTheoLiveApiEventMap[(typeof FORWARDED_THEOLIVE_EVENTS)[number]];

function fromTimeRanges(timeRanges: TimeRanges): TimeRange[] {
  const result: TimeRange[] = [];
  for (let i = 0; i < timeRanges.length; i++) {
    result.push({
      start: timeRanges.start(i) * 1e3,
      end: timeRanges.end(i) * 1e3,
    });
  }
  return result;
}
