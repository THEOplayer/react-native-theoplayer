// THEOplayerRCTView+PeakBitRate.swift

import Foundation
import THEOplayerSDK

struct PeakBitRateConfig {
    /// The `abr.preferredPeakBitRate` set by the app, in bps. 0 means no limit.
    var preferredPeakBitRate: Double = 0
    /// The highest bandwidth of the target video qualities, in bps. 0 means no limit.
    var targetQualityPeakBitRate: Double = 0
}

extension THEOplayerRCTView {

    func setPreferredPeakBitRate(_ bitRate: Double, on player: THEOplayer) {
        self.peakBitRateConfig.preferredPeakBitRate = bitRate
        self.applyPeakBitRate(on: player)
    }

    // AVPlayer ignores target qualities on HLS, so their highest bandwidth is also applied as a peak bitrate cap.
    func setTargetQualityPeakBitRate(_ bitRate: Double, on player: THEOplayer) {
        guard bitRate != self.peakBitRateConfig.targetQualityPeakBitRate else { return }
        self.peakBitRateConfig.targetQualityPeakBitRate = bitRate
        self.applyPeakBitRate(on: player)
    }

    private func applyPeakBitRate(on player: THEOplayer) {
        let config = self.peakBitRateConfig
        let peakBitRate = [config.preferredPeakBitRate, config.targetQualityPeakBitRate].filter { $0 > 0 }.min() ?? 0
        if DEBUG_PLAYER_API { PrintUtils.printLog(logText: "[NATIVE] Setting preferredPeakBitRate \(peakBitRate) on TheoPlayer") }
        player.abr.preferredPeakBitRate = peakBitRate
    }
}
