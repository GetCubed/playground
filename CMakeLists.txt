cmake_minimum_required(VERSION 3.22)
project(MyVSTPlugin VERSION 0.1.0)

set(CMAKE_CXX_STANDARD 17)

# ─── Fetch JUCE ───────────────────────────────────────────────────────────────
include(FetchContent)
FetchContent_Declare(
    JUCE
    GIT_REPOSITORY https://github.com/juce-framework/JUCE.git
    GIT_TAG        7.0.12
    GIT_SHALLOW    TRUE
)
FetchContent_MakeAvailable(JUCE)

# ─── Build React UI (optional, can be run manually with: cd ui && npm run build)
find_program(NPM_EXECUTABLE npm)
if(NPM_EXECUTABLE)
    add_custom_target(build_ui
        COMMAND ${NPM_EXECUTABLE} install --prefer-offline
        COMMAND ${NPM_EXECUTABLE} run build
        WORKING_DIRECTORY ${CMAKE_SOURCE_DIR}/ui
        COMMENT "Building React UI..."
    )
endif()

add_subdirectory(plugin)
