juce_add_plugin(MyVSTPlugin
    # Plugin metadata
    COMPANY_NAME            "YourCompany"
    PLUGIN_MANUFACTURER_CODE Mnfr
    PLUGIN_CODE             Myvp
    FORMATS                 VST3 AU Standalone
    PRODUCT_NAME            "My VST Plugin"

    # Identifiers
    BUNDLE_ID               "com.yourcompany.myvstplugin"
    VST3_CATEGORIES         "Fx"
    AU_MAIN_TYPE            kAudioUnitType_Effect

    IS_SYNTH                FALSE
    NEEDS_MIDI_INPUT        FALSE
    NEEDS_MIDI_OUTPUT       FALSE
    IS_MIDI_EFFECT          FALSE
    EDITOR_WANTS_KEYBOARD_FOCUS FALSE

    # Embed the built React UI as BinaryData so the plugin is self-contained
    BINARY_DATA_NAMESPACE   BinaryData
)

# ─── Source files ─────────────────────────────────────────────────────────────
target_sources(MyVSTPlugin PRIVATE
    src/PluginProcessor.cpp
    src/PluginEditor.cpp
)

# ─── Embed React UI assets ───────────────────────────────────────────────────
# After `npm run build` in ui/, the output lands in plugin/resources/ui/.
# juce_add_binary_data packs them into a static lib linked to the plugin.
file(GLOB_RECURSE UI_FILES "${CMAKE_CURRENT_SOURCE_DIR}/resources/ui/*")
if(UI_FILES)
    juce_add_binary_data(PluginBinaryData SOURCES ${UI_FILES})
    target_link_libraries(MyVSTPlugin PRIVATE PluginBinaryData)
endif()

# ─── Compiler definitions ────────────────────────────────────────────────────
target_compile_definitions(MyVSTPlugin PUBLIC
    JUCE_WEB_BROWSER=1
    JUCE_USE_CURL=0
    JUCE_VST3_CAN_REPLACE_VST2=0
)

# ─── JUCE modules ────────────────────────────────────────────────────────────
target_link_libraries(MyVSTPlugin PRIVATE
    juce::juce_audio_basics
    juce::juce_audio_devices
    juce::juce_audio_formats
    juce::juce_audio_plugin_client
    juce::juce_audio_processors
    juce::juce_audio_utils
    juce::juce_core
    juce::juce_data_structures
    juce::juce_events
    juce::juce_graphics
    juce::juce_gui_basics
    juce::juce_gui_extra        # WebBrowserComponent lives here
    PUBLIC
    juce::juce_recommended_config_flags
    juce::juce_recommended_lto_flags
    juce::juce_recommended_warning_flags
)
