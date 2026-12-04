import type { Event } from '../event/Event';
import type {
  ContentProtectionErrorEvent,
  ContentProtectionSuccessEvent,
  CurrentSourceChangeEvent,
  DimensionChangeEvent,
  DurationChangeEvent,
  ErrorEvent,
  LoadedMetadataEvent,
  ProgressEvent,
  RateChangeEvent,
  ReadyStateChangeEvent,
  SegmentNotFoundEvent,
  TimeUpdateEvent,
  PresentationModeChangeEvent,
  VolumeChangeEvent,
  SeekedEvent,
  SeekingEvent,
  VideoResizeEvent,
} from '../event/PlayerEvent';
import type { MediaTrackEvent, MediaTrackListEvent, TextTrackEvent, TextTrackListEvent } from '../event/TrackEvent';
import type { AdEvent } from '../event/AdEvent';
import type { CastEvent } from '../event/CastEvent';
import type { TheoAdsEvent } from '../event/TheoAdsEvent';
import type { TheoLiveEvent } from '../event/TheoLiveEvent';

/**
 * The event types dispatched by the {@link react-native-theoplayer!THEOplayer}.
 *
 * @category Player
 * @category Events
 * @public
 */
export enum PlayerEventType {
  PLAY = 'play',
  CANPLAY = 'canplay',
  PLAYING = 'playing',
  SOURCE_CHANGE = 'sourcechange',
  CURRENT_SOURCE_CHANGE = 'currentsourcechange',
  LOAD_START = 'loadstart',
  LOADED_METADATA = 'loadedmetadata',
  LOADED_DATA = 'loadeddata',
  READYSTATE_CHANGE = 'readystatechange',
  ERROR = 'error',
  PROGRESS = 'progress',
  PAUSE = 'pause',
  SEEKING = 'seeking',
  SEEKED = 'seeked',
  ENDED = 'ended',
  TIME_UPDATE = 'timeupdate',
  DURATION_CHANGE = 'durationchange',
  RATE_CHANGE = 'ratechange',
  SEGMENT_NOT_FOUND = 'segmentnotfound',
  TEXT_TRACK_LIST = 'texttracklist',
  TEXT_TRACK = 'texttrack',
  MEDIA_TRACK_LIST = 'mediatracklist',
  MEDIA_TRACK = 'mediatrack',
  AD_EVENT = 'adevent',
  THEOADS_EVENT = 'theoads',
  THEOLIVE_EVENT = 'theolive',
  CAST_EVENT = 'castevent',
  VOLUME_CHANGE = 'volumechange',
  WAITING = 'waiting',
  PRESENTATIONMODE_CHANGE = 'presentationmodechange',
  DESTROY = 'destroy',
  DIMENSION_CHANGE = 'dimensionchange',
  VIDEO_RESIZE = 'videoresize',
  CONTENT_PROTECTION_ERROR = 'contentprotectionerror',
  CONTENT_PROTECTION_SUCCESS = 'contentprotectionsuccess',
  VIEW_TAP = 'viewtap',
}

/**
 * The events dispatched by THEOplayer.
 *
 * @category Player
 * @category Events
 * @public
 */
export interface PlayerEventMap {
  /**
   * Dispatched when the player can resume playback of the media data.
   */
  [PlayerEventType.CANPLAY]: Event<PlayerEventType.CANPLAY>;

  /**
   * Dispatched when the player's internal paused state changes to `false`.
   */
  [PlayerEventType.PLAY]: Event<PlayerEventType.PLAY>;

  /**
   * Dispatched when playback is ready to start after having been paused or delayed due to lack of media data.
   */
  [PlayerEventType.PLAYING]: Event<PlayerEventType.PLAYING>;

  /**
   * Dispatched when the presentationMode of the player changes.
   */
  [PlayerEventType.PRESENTATIONMODE_CHANGE]: PresentationModeChangeEvent;

  /**
   * Dispatched when the player's source changes.
   */
  [PlayerEventType.SOURCE_CHANGE]: Event<PlayerEventType.SOURCE_CHANGE>;

  /**
   * Dispatched when the current source, which is chosen from the source description's sources, changes.
   */
  [PlayerEventType.CURRENT_SOURCE_CHANGE]: CurrentSourceChangeEvent;

  /**
   * Dispatched when the player starts loading the manifest.
   */
  [PlayerEventType.LOAD_START]: Event<PlayerEventType.LOAD_START>;

  /**
   * Dispatched when the player determines the metadata for its source.
   */
  [PlayerEventType.LOADED_METADATA]: LoadedMetadataEvent;

  /**
   * Dispatched when the player can render the media data at the current playback position for the first time.
   */
  [PlayerEventType.LOADED_DATA]: Event<PlayerEventType.LOADED_DATA>;

  /**
   * Dispatched when the player's readyState has changed.
   */
  [PlayerEventType.READYSTATE_CHANGE]: ReadyStateChangeEvent;

  /**
   * Dispatched when the player's volume changes.
   */
  [PlayerEventType.VOLUME_CHANGE]: VolumeChangeEvent;

  /**
   * Dispatched when an error occurs.
   */
  [PlayerEventType.ERROR]: ErrorEvent;

  /**
   * Dispatched each time the player has loaded media data.
   */
  [PlayerEventType.PROGRESS]: ProgressEvent;

  /**
   * Dispatched when the player's internal paused state changes to `true`.
   */
  [PlayerEventType.PAUSE]: Event<PlayerEventType.PAUSE>;

  /**
   * Dispatched when a seek operation starts and the player is seeking a new position.
   */
  [PlayerEventType.SEEKING]: SeekingEvent;

  /**
   * Dispatched when a seek operation completed and the current playback position has changed.
   */
  [PlayerEventType.SEEKED]: SeekedEvent;

  /**
   * Dispatched when playback has stopped because the end of the media was reached or because
   * no further data is available.
   */
  [PlayerEventType.ENDED]: Event<PlayerEventType.ENDED>;

  /**
   * Dispatched when playback has stopped because the next frame is not available, but the
   * player expects that frame to become available in due course.
   */
  [PlayerEventType.WAITING]: Event<PlayerEventType.WAITING>;

  /**
   * Dispatched each time the current playback position changed.
   */
  [PlayerEventType.TIME_UPDATE]: TimeUpdateEvent;

  /**
   * Dispatched when the player's duration attribute has been updated.
   */
  [PlayerEventType.DURATION_CHANGE]: DurationChangeEvent;

  /**
   * Dispatched when the player's playbackRate changes.
   */
  [PlayerEventType.RATE_CHANGE]: RateChangeEvent;

  /**
   * Dispatched when a segment can not be found.
   *
   * @remarks
   * <br/> - Only dispatched on DASH streams.
   */
  [PlayerEventType.SEGMENT_NOT_FOUND]: SegmentNotFoundEvent;

  /**
   * Dispatched when a text track list event occurs.
   */
  [PlayerEventType.TEXT_TRACK_LIST]: TextTrackListEvent;

  /**
   * Dispatched when a text track event occurs.
   */
  [PlayerEventType.TEXT_TRACK]: TextTrackEvent;

  /**
   * Dispatched when a media track list event occurs.
   */
  [PlayerEventType.MEDIA_TRACK_LIST]: MediaTrackListEvent;

  /**
   * Dispatched when a media track event occurs.
   */
  [PlayerEventType.MEDIA_TRACK]: MediaTrackEvent;

  /**
   * Dispatched when an ad event occurs.
   */
  [PlayerEventType.AD_EVENT]: AdEvent;

  /**
   * Dispatched when a THEOads event occurs.
   */
  [PlayerEventType.THEOADS_EVENT]: TheoAdsEvent;

  /**
   * Dispatched when a THEOlive event occurs.
   */
  [PlayerEventType.THEOLIVE_EVENT]: TheoLiveEvent;

  /**
   * Dispatched when a cast event occurs, either for Chromecast or Airplay.
   */
  [PlayerEventType.CAST_EVENT]: CastEvent;

  /**
   * Dispatched when the player will be destroyed.
   */
  [PlayerEventType.DESTROY]: Event<PlayerEventType.DESTROY>;

  /**
   * Dispatched when the player size changes.
   */
  [PlayerEventType.DIMENSION_CHANGE]: DimensionChangeEvent;

  /**
   * Dispatched when the video size changes.
   */
  [PlayerEventType.VIDEO_RESIZE]: VideoResizeEvent;

  /**
   * Dispatched when an error related to content protection occurs.
   */
  [PlayerEventType.CONTENT_PROTECTION_ERROR]: ContentProtectionErrorEvent;

  /**
   * Dispatched when content protection succeeds, i.e. when the key session for a media track was successfully set up.
   */
  [PlayerEventType.CONTENT_PROTECTION_SUCCESS]: ContentProtectionSuccessEvent;

  /**
   * Dispatched when the user taps or clicks the player view.
   *
   * @remarks
   * <br/> - Also dispatched when the tap lands on an element that the player draws on top of the video, such as a THEOads
   * overlay. The order relative to that element's own handling of the tap is not guaranteed.
   * <br/> - Not dispatched for taps on views placed on top of the player view, such as UI controls.
   * <br/> - Not dispatched on tvOS, or on Android TV devices without touch input.
   * <br/> - On Web, not dispatched for taps inside an iframe drawn by the player, such as Google IMA ads.
   * <br/> - On Android and iOS, not dispatched for a long press. On Web, a long press counts as a click.
   * <br/> - UI implementations can use it to show or hide their controls while letting taps through to the player.
   */
  [PlayerEventType.VIEW_TAP]: Event<PlayerEventType.VIEW_TAP>;
}
