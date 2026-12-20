@echo off
REM Gallery CLI Activation Script for Windows Command Prompt

REM Get script directory
set SCRIPT_DIR=%~dp0
set INTERNAL_DIR=%SCRIPT_DIR%..
set VENV_DIR=%INTERNAL_DIR%\venv

REM Check if virtual environment exists
if not exist "%VENV_DIR%" (
    echo Virtual environment not found. Creating...
    python -m venv "%VENV_DIR%"
    
    REM Activate and install dependencies
    call "%VENV_DIR%\Scripts\activate.bat"
    pip install -r "%INTERNAL_DIR%\requirements.txt"
    echo Virtual environment created successfully!
) else (
    call "%VENV_DIR%\Scripts\activate.bat"
)

REM Create gallery command alias
doskey gallery=python "%SCRIPT_DIR%cli.py" $*
doskey deactivate_gallery=call "%VENV_DIR%\Scripts\deactivate.bat" $T echo Gallery CLI deactivated

echo Gallery CLI activated!
python "%SCRIPT_DIR%cli.py" help --commands
echo.
echo Run deactivate_gallery to exit or gallery help for examples.
