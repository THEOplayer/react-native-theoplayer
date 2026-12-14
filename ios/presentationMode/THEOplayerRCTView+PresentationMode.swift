// THEOplayerRCTView+PresentationMode.swift

import Foundation
import THEOplayerSDK

extension THEOplayerRCTView {
    
    func setPresentationMode(newPresentationMode: THEOplayerSDK.PresentationMode)  {
        guard newPresentationMode != .pictureInPicture || self.pipConfig.enabled else { return }
        self.presentationModeManager.setPresentationModeFromRN(newPresentationMode: newPresentationMode)
    }
}
