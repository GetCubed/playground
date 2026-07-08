#pragma once

#include "PluginProcessor.h"
#include <juce_gui_extra/juce_gui_extra.h>

/**
 * PluginEditor hosts a WebBrowserComponent that renders the React UI.
 *
 * Communication flow:
 *   React  → JUCE  :  window.__JUCE__.postMessage(jsonString)
 *   JUCE   → React :  webBrowser->executeJavaScript("window.__receiveFromJuce('" + json + "')")
 */
class PluginEditor final : public juce::AudioProcessorEditor,
                           private juce::AudioProcessorValueTreeState::Listener
{
public:
    explicit PluginEditor (PluginProcessor& p);
    ~PluginEditor() override;

    void resized() override;

private:
    // ─── Helpers ──────────────────────────────────────────────────────────────
    void loadUI();
    void sendAllParamsToUI();
    void sendParamToUI (const juce::String& paramId, float value);

    // ─── APVTS listener: fires when a parameter changes ───────────────────────
    void parameterChanged (const juce::String& paramId, float newValue) override;

    // ─── Data ─────────────────────────────────────────────────────────────────
    PluginProcessor& processor;
    std::unique_ptr<juce::WebBrowserComponent> webBrowser;

    JUCE_DECLARE_NON_COPYABLE_WITH_LEAK_DETECTOR (PluginEditor)
};
