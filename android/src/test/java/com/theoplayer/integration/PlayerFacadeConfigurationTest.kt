package com.theoplayer.integration

import com.facebook.react.bridge.JavaOnlyMap
import com.google.ads.interactivemedia.v3.api.ImaSdkFactory
import com.google.ads.interactivemedia.v3.api.ImaSdkSettings
import com.theoplayer.PlayerConfigAdapter
import org.junit.Assert.*
import org.junit.Test
import org.mockito.ArgumentMatchers.anyString
import org.mockito.Mockito.mock
import org.mockito.Mockito.mockStatic
import org.mockito.Mockito.never
import org.mockito.Mockito.verify
import org.mockito.Mockito.`when`

class PlayerFacadeConfigurationTest {
  @Test fun imaAppliesDistinctPpidAndSessionId() {
    val settings = imaSdkSettings("ppid", PPID, "sessionID", SESSION_ID)
    verify(settings).setPpid(PPID)
    verify(settings).setSessionId(SESSION_ID)
  }

  @Test fun imaAppliesSessionIdWithoutPpid() {
    val settings = imaSdkSettings("sessionID", SESSION_ID)
    verify(settings, never()).setPpid(anyString())
    verify(settings).setSessionId(SESSION_ID)
  }

  @Test fun imaAppliesPpidWithoutSettingSessionId() {
    val settings = imaSdkSettings("ppid", PPID)
    verify(settings).setPpid(PPID)
    verify(settings, never()).setSessionId(anyString())
  }

  @Test fun imaLeavesBothIdsUnsetWhenOmitted() {
    val settings = imaSdkSettings()
    verify(settings, never()).setPpid(anyString())
    verify(settings, never()).setSessionId(anyString())
  }

  @Test fun facadeOptInDefaultsOffAndLeavesOriginalPlayerUntouched() {
    for (props in listOf(null, JavaOnlyMap(), JavaOnlyMap.of("usePlayerFacade", false), JavaOnlyMap.of("usePlayerFacade", null))) {
      val host = PlayerFacadeTestHost()
      val enabled = PlayerConfigAdapter(props).usePlayerFacade()
      assertFalse(enabled)
      assertSame(host.player, PlayerFacade.create(host.player, enabled))
      assertEquals(0, host.adsReads)
      assertTrue(host.adListeners.isEmpty())
      assertTrue(host.playerListeners.isEmpty())
    }
  }

  @Test fun optInCreatesFacadeBeforeRegistrationAndExposesContentPlayer() {
    val host = PlayerFacadeTestHost()
    val enabled = PlayerConfigAdapter(JavaOnlyMap.of("usePlayerFacade", true)).usePlayerFacade()
    assertTrue(enabled)
    val player = PlayerFacade.create(host.player, enabled) as PlayerFacade
    assertSame(host.player, player.contentPlayer)
    assertNotSame(host.player, player)
    player.close()
  }

  private fun imaSdkSettings(vararg imaProps: String): ImaSdkSettings {
    val props = JavaOnlyMap.of("ads", JavaOnlyMap.of("ima", JavaOnlyMap.of(*imaProps)))
    val factory = mock(ImaSdkFactory::class.java)
    val settings = mock(ImaSdkSettings::class.java)
    `when`(factory.createImaSdkSettings()).thenReturn(settings)

    return mockStatic(ImaSdkFactory::class.java).use { factoryStatic ->
      factoryStatic.`when`<ImaSdkFactory> { ImaSdkFactory.getInstance() }.thenReturn(factory)
      PlayerConfigAdapter(props).imaSdkSettings()
    }
  }

  private companion object {
    const val PPID = "publisher-provided-id"
    const val SESSION_ID = "baa45650-4561-4526-ab36-51fcb932bb42"
  }
}
