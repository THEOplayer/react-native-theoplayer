import React, { useEffect, useRef } from 'react';
import type { THEOplayerViewProps } from 'react-native-theoplayer';
import { PlayerEventType } from 'react-native-theoplayer';
import { ChromelessPlayer } from 'theoplayer';
import { THEOplayerWebAdapter } from './adapter/THEOplayerWebAdapter';
import { BaseEvent } from './adapter/event/BaseEvent';
import { useIsAttached } from './hooks/useIsAttached';

export function THEOplayerView(props: React.PropsWithChildren<THEOplayerViewProps>) {
  const { config, children, onPlayerReady, onPlayerDestroy, testID } = props;
  const player = useRef<ChromelessPlayer | null>(null);
  const adapter = useRef<THEOplayerWebAdapter | null>(null);
  const container = useRef<HTMLDivElement | null>(null);
  const attachedToDocument = useIsAttached(container);

  useEffect(() => {
    // Create player inside container once it is attached to the document.
    if (container.current && attachedToDocument) {
      const ads = {
        ...config?.ads,
        googleIma: {
          ...config?.ads?.ima,
          useNativeIma: true,
          language: config?.ui?.language ?? 'en',
        },
      };
      const updatedConfig = {
        ...config,
        allowNativeFullscreen: true,
        ads,
      };
      player.current = new ChromelessPlayer(container.current, updatedConfig);

      // Adapt native player to react-native player.
      adapter.current = new THEOplayerWebAdapter(player.current, config);

      // Expose players for easy access from the browser console.
      // @ts-ignore
      window.player = adapter.current;
      // @ts-ignore
      window.nativePlayer = player.current;

      // Notify the player is ready
      onPlayerReady?.(adapter.current);
    }

    // Clean-up
    return () => {
      const adapterRef = adapter.current;
      const playerRef = player.current;
      if (adapterRef) {
        onPlayerDestroy?.(adapterRef);
        adapterRef.destroy();
        adapter.current = null;
      } else if (playerRef) {
        // Adapter construction failed between `new ChromelessPlayer(...)`
        // and `new THEOplayerWebAdapter(...)` — destroy the raw player ourselves.
        playerRef.destroy();
      }
      player.current = null;
      if (typeof window !== 'undefined') {
        // Only clear globals if they still point to our instances — a second
        // player may have mounted and overwritten them.
        // @ts-ignore
        if (window.player === adapterRef) window.player = undefined;
        // @ts-ignore
        if (window.nativePlayer === playerRef) window.nativePlayer = undefined;
      }
    };
    // TODO: Follow the rules of react hooks, to be fixed in next major because it's a breaking change for some customers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [container, attachedToDocument]);

  const onClick = () => {
    adapter.current?.dispatchEvent(new BaseEvent(PlayerEventType.VIEW_TAP));
  };

  return (
    // Note: `display: contents` causes an element's children to appear as if they were direct children of the element's parent,
    // ignoring the element itself.
    // It's necessary to make sure we do not interfere with the IMA container
    <div id={'theoplayer-root-container'} data-testid={testID} style={{ display: CSS.supports('display', 'contents') ? 'contents' : 'flex' }}>
      {!CSS.supports('aspect-ratio', '16/9') ? (
        // Handle aspect-ratio 16/9 with padding-top: 56.25% to support older versions.
        // {@link https://www.w3schools.com/howto/howto_css_aspect_ratio.asp}
        <div style={styles.containerNoAspectRatio}>
          <div ref={container} style={styles.absoluteFillNoAspectRatio} className="theoplayer-container" onClick={onClick} />
        </div>
      ) : (
        <div ref={container} style={styles.container} className="theoplayer-container" onClick={onClick} />
      )}
      {children}
    </div>
  );
}

const styles = {
  // by default stretch the video to cover the container.
  // Override using the 'theoplayer-container' class.
  container: {
    display: 'flex',
    position: 'relative',
    width: '100%',
    height: '100%',
    maxHeight: '100vh',
    maxWidth: '100vw',
    aspectRatio: '16 / 9',
    isolation: 'isolate',
  } as React.CSSProperties,
  containerNoAspectRatio: {
    width: '100%',
    position: 'relative',
    paddingTop: '56.25%',
  } as React.CSSProperties,
  absoluteFillNoAspectRatio: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    width: '100%',
    height: '100%',
    isolation: 'isolate',
  } as React.CSSProperties,
};
