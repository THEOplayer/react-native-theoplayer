/**
 * Describes the configuration of the picture-in-picture feature.
 *
 * @public
 */
export interface PiPConfiguration {
  /**
   * Whether Picture in Picture is enabled. When false, automatic entry (including from fullscreen)
   * and explicit player requests to enter Picture in Picture are disabled.
   *
   * @remarks On iOS, setting this to `false` while PiP is active closes it and reports a presentation mode change with `event.context.pip` set to `PresentationModeChangePipContext.CLOSED`.
   * On Web, this blocks player requests but does not control browser-provided PiP controls.
   * On Android, disabling PiP does not dismiss a PiP window that is already open.
   * @defaultValue `true`
   */
  readonly enabled?: boolean;

  /**
   * Whether Picture in Picture should be allowed to start automatically from inline, when transitioning to background.
   *
   * @defaultValue `false`
   */
  readonly startsAutomatically?: boolean;

  /**
   * Whether Picture in Picture should reparent player to the root.
   *
   * @defaultValue `false`
   *
   * @platform android
   */
  readonly reparentPip?: boolean;

  /**
   * Whether Picture in Picture should remain active when setting a new (non-undefined) source.
   *
   * @defaultValue `false`
   *
   * @platform ios
   */
  readonly retainPipOnSourceChange?: boolean;
}
