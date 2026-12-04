require "json"

package = JSON.parse(File.read(File.join(__dir__, "package.json")))

theofeatures = []

# Try to read features from ENV (comma-separated), e.g. "THEO_ADS,GOOGLE_IMA"
if ENV["THEO_FEATURES"]
  puts "Reading THEOplayer features from ENV"
  theofeatures = ENV["THEO_FEATURES"].split(",").map(&:strip)
end

# Fallback to config files if ENV not set or empty
if theofeatures.empty?
  theoconfigfiles = ["theoplayer-config.json", "react-native-theoplayer.json"]
  # support monorepos and custom folder structure by walking up to the root
  walkroot = Pod::Config.instance.installation_root
  walkroot = walkroot.parent if walkroot.realpath == Pathname(__dir__).realpath
  searchdirs = [Pathname("#{__dir__}/../..")] + walkroot.ascend.to_a
  configpaths = searchdirs.map { |dir| theoconfigfiles.map { |file| dir.join(file) }.select(&:exist?) }.find(&:any?) || []
  configpaths.each do |configpath|
    puts "THEOplayer config found: #{configpath}"
    theofeatures = Array(JSON.parse(configpath.read).dig("ios", "features"))
    break if theofeatures.any?
  end
end

Pod::Spec.new do |s|
  s.name         = "react-native-theoplayer"
  s.version      = package["version"]
  s.summary      = package["description"]
  s.homepage     = package["homepage"]
  s.license      = package["license"]
  s.authors      = package["author"]

  s.platforms    = { :ios => "15.0", :tvos => "15.0" }
  s.source       = { :git => "https://www.theoplayer.com/.git", :tag => "#{s.version}" }

  s.source_files = 'ios/*.{h,m,swift}', 'ios/ads/*.swift', 'ios/casting/*.swift', 'ios/contentprotection/*.swift', 'ios/pip/*.swift', 'ios/backgroundAudio/*.swift', 'ios/cache/*.swift', 'ios/sideloadedMetadata/*.swift', 'ios/eventBroadcasting/*.swift' , 'ios/ui/*.swift', 'ios/presentationMode/*.swift', 'ios/viewController/*.swift', 'ios/THEOlive/*.swift', 'ios/THEOads/*.swift', 'ios/millicast/*.swift', 'ios/cmcd/*.swift', 'ios/mediaControl/*.swift', 'ios/metrics/*.swift'
  s.resources = ['ios/*.css']

  # ReactNative Dependency
  s.dependency "React-Core"

  # THEOplayer Dependency
  puts "Adding THEOplayerSDK-core"
  s.dependency "THEOplayerSDK-core", "~> 11.17"

  # THEOlive Dependency
  puts "Adding THEOplayer-Integration-THEOlive"
  s.dependency "THEOplayer-Integration-THEOlive", "~> 11.17"

  # Feature based integration dependencies
  if theofeatures.include?("GOOGLE_IMA")
	puts "Adding THEOplayer-Integration-GoogleIMA"
    s.dependency "THEOplayer-Integration-GoogleIMA", "~> 11.17"
  end

  if theofeatures.include?("CHROMECAST")
	puts "Adding THEOplayer-Integration-GoogleCast"
    s.ios.dependency "THEOplayer-Integration-GoogleCast", "~> 11.17"
  end

  if theofeatures.include?("THEO_ADS")
	puts "Adding THEOplayer-Integration-THEOads"
    s.dependency "THEOplayer-Integration-THEOads", "~> 11.17"
  end

  if theofeatures.include?("MILLICAST")
  puts "Adding THEOplayer-Integration-Millicast"
    s.dependency "THEOplayer-Integration-Millicast", "~> 11.17"
  end

  # Feature based connector dependencies
  if theofeatures.include?("SIDELOADED_TEXTTRACKS")
	puts "Adding THEOplayer-Connector-SideloadedSubtitle"
    s.dependency "THEOplayer-Connector-SideloadedSubtitle", "~> 11.0", "> 11.0.1"
  end

end
