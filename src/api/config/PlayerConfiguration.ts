import type { AdsConfiguration } from '../ads/AdsConfiguration';
import type { CastConfiguration } from '../cast/CastConfiguration';
import type { MediaControlConfiguration } from '../media/MediaControlConfiguration';
import type { RetryConfiguration } from '../utils/RetryConfiguration';
import type { UIConfiguration } from '../ui/UIConfiguration';
import { TheoLiveConfiguration } from '../theolive/TheoLiveConfiguration';
import type { CmcdPlayerConfiguration } from '../cmcd/CmcdConfiguration';
import type { AudioSessionMode } from '../backgroundAudio/BackgroundAudioConfiguration';

/**
 * Describes a player's configuration.
 *
 * @category Player
 * @public
 */
export interface PlayerConfiguration {
  /**
   * The directory in which the THEOplayer library worker files are located.
   * These worker files are THEOplayer.transmux.*
   *
   * @remarks
   * <br/> - This parameter is required when using a HLS source and has no default.
   *
   * @example
   * `'/lib/theoplayer/'`
   */
  libraryLocation?: string;

  /**
   * The muted autoplay policy for web.
   *
   * @remarks
   * <br/> - The muted autoplay policy is impacted by this property and {@link theoplayer!SourceConfiguration.mutedAutoplay}.
   *
   * @defaultValue `'none'`.
   */
  mutedAutoplay?: MutedAutoplayConfiguration;

  /**
   * The ads configuration for the player.
   */
  ads?: AdsConfiguration;

  /**
   * The cast configuration for the player.
   */
  cast?: CastConfiguration;

  /**
   * The ui configuration for the underlying native player. Applies to Ad UI.
   */
  ui?: UIConfiguration;

  /**
   * The configuration of media controls and media sessions across platforms.
   */
  mediaControl?: MediaControlConfiguration;

  /**
   * The native audio session mode to apply before creating the player.
   *
   * @remarks
   * The audio session is shared by all players in the app. For backward compatibility,
   * the deprecated `BackgroundAudioConfiguration.audioSessionMode` still overrides
   * this value when set after player creation.
   *
   * @defaultValue `AudioSessionMode.MOVIE_PLAYBACK`
   * @platform ios
   */
  readonly audioSessionMode?: AudioSessionMode;

  /**
   * The license for the player
   */
  readonly license?: string;

  /**
   * The url to fetch the license for the player
   */
  readonly licenseUrl?: string;

  /**
   * Sets whether DateRange tags from the playlists should be imported as a textTrack.
   */
  readonly hlsDateRange?: boolean;

  /**
   * The retry configuration for the player.
   *
   * @platform web,android
   */
  readonly retryConfiguration?: RetryConfiguration;

  /**
   * The offset in seconds used to determine the live point.
   * This live point is the end of the manifest minus the provided offset.
   *
   * @defaultValue Three times the target duration of a segment, as specified by the manifest.
   *
   * @platform web,android
   */
  liveOffset?: number;

  /**
   * The THEOlive configuration for the player.
   */
  theoLive?: TheoLiveConfiguration;

  /**
   * Whether multimedia tunneling is enabled for the player or not.
   *
   * @defaultValue false
   *
   * @platform android
   *
   * @remarks
   * <br/> - Only supported with the Media3 integration.
   * <br/> - Only supported if the media being played includes both audio and video.
   * <br/> - Only supported on limited number of video codecs and devices.
   */
  tunnelingEnabled?: boolean;

  /**
   * Whether the player should use android.net.http.HttpEngine or Cronet for its network stack, if available.
   *
   * @defaultValue true
   *
   * @platform android
   *
   * @remarks
   * <br/> - Only supported with the Media3 integration.
   * <br/> - When set to true, the player will attempt to use either android.net.http.HttpEngine or Cronet for its network requests.
   * <br/> - When set to false, the player will always use java.net.HttpURLConnection.
   */
  useHttpEngine?: boolean;

  /**
   * Whether debug logs from the underlying Android SDK should be enabled.
   *
   * @defaultValue false
   *
   * @platform android
   *
   * @remarks
   * <br/> - When set to true, all debug log tags from the native Android SDK will be enabled.
   */
  debugLogsEnabled?: boolean;

  /**
   * Sets whether captions should automatically apply a system-defined style.
   *
   * @defaultValue false
   *
   * @platform android
   *
   * @remarks
   * <br/> - Any user-defined overrides are still respected.
   */
  useSystemCaptionStyle?: boolean;

  /**
   * The CMCD configuration for the player.
   *
   * @remarks
   * <br/> - Available since v11.4.0.
   * <br/> - Configures event mode reporting for Common Media Client Data (CTA-5004).
   * <br/> - Source-level configuration can override player-level values. See {@link CmcdSourceConfiguration}.
   */
  cmcd?: CmcdPlayerConfiguration;

  /**
   * Whether to expose a stable player facade for integration-owned playback and advertising.
   *
   * @remarks
   * <br/> - Set this option at player creation, before registering an integration.
   * <br/> - On Web, the facade is exposed through {@link THEOplayer.nativeHandle}.
   * <br/> - On Android, integrations register through the native `ReactTHEOplayerView` API.
   * <br/> - The content player remains available to integrations without facade overrides.
   * <br/> - This option has no effect on iOS or tvOS.
   *
   * @experimental This API is subject to change or removal without notice.
   * @defaultValue false
   * @platform web,android
   */
  readonly usePlayerFacade?: boolean;
}

/**
 * The muted autoplay policy of a player for web.
 *
 * @remarks
 * <br/> - `'none'`: Disallow muted autoplay. If the player is requested to autoplay while unmuted, and the platform does not support unmuted autoplay, the player will not start playback.
 * <br/> - `'all'`: Allow muted autoplay. If the player is requested to autoplay while unmuted, and the platform supports muted autoplay, the player will start muted playback.
 * <br/> - `'content'`: Allow muted autoplay only for the main content. Disallow muted autoplay for e.g. advertisements. (Not yet supported.)
 *
 * @public
 */
export type MutedAutoplayConfiguration = 'none' | 'all' | 'content';
