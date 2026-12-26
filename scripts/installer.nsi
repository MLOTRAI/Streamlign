; Installs for the present user only, so it never asks for an administrator. Called by scripts/make-installer.py.
Unicode true
ManifestDPIAware true
!include MUI2.nsh
!include FileFunc.nsh

!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Streamlign"
Name "Streamlign"
OutFile "${EXE}"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Streamlign"
InstallDirRegKey HKCU "${KEY}" "InstallLocation"
SetCompressor /SOLID lzma
SetCompressorDictSize 64
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Streamlign"
VIAddVersionKey "FileDescription" "Streamlign Setup"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" "AGPL-3.0"

!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define MUI_ABORTWARNING
!define MUI_WELCOMEFINISHPAGE_BITMAP "${SIDE}"
!define MUI_LANGDLL_ALLLANGUAGES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Streamlign.exe"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_SHOWREADME_TEXT "$(DESKTOP)"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION DesktopShortcut
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "${LICENSE}"
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE OwnFolder
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!include "${PARTS}"

; the language of Windows is used, without asking; /LANG=1025 chooses another one
Function .onInit
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/LANG=" $1
  IfErrors +2
  StrCpy $LANGUAGE $1
FunctionEnd

; a folder that holds other things gets a folder of ours inside it
Function OwnFolder
  IfFileExists "$INSTDIR\Streamlign.exe" done
  ${GetFileName} "$INSTDIR" $0
  StrCmp $0 "Streamlign" done
  IfFileExists "$INSTDIR\*.*" 0 done
  StrCpy $INSTDIR "$INSTDIR\Streamlign"
  done:
FunctionEnd

Function DesktopShortcut
  CreateShortcut "$DESKTOP\Streamlign.lnk" "$INSTDIR\Streamlign.exe"
FunctionEnd

; the program file cannot be opened for writing while the program runs
!macro WaitClosed
  again:
  IfFileExists "$INSTDIR\Streamlign.exe" 0 free
  ClearErrors
  FileOpen $0 "$INSTDIR\Streamlign.exe" a
  IfErrors 0 closed
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(RUNNING)" /SD IDCANCEL IDRETRY again
  SetErrorLevel 2
  Abort
  closed:
  FileClose $0
  free:
!macroend

Section
  !insertmacro WaitClosed
  IfFileExists "$INSTDIR\Streamlign.exe" 0 +2
  RMDir /r "$INSTDIR\resources\app"      ; the pages of an older version; settings are in "data" and stay
  SetOutPath "$INSTDIR"
  File /r "${APP}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Streamlign.lnk" "$INSTDIR\Streamlign.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Streamlign"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Streamlign.exe"
  WriteRegStr HKCU "${KEY}" "Publisher" "Streamlign (unofficial)"
  WriteRegStr HKCU "${KEY}" "URLInfoAbout" "https://github.com/MLOTRAI/Streamlign"
  WriteRegStr HKCU "${KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" ${SIZE}
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
SectionEnd

Section Uninstall
  !insertmacro WaitClosed
  !insertmacro RemoveFiles
  MessageBox MB_YESNO|MB_DEFBUTTON2|MB_ICONQUESTION "$(SETTINGS)" /SD IDNO IDNO keep
  RMDir /r "$INSTDIR\data"
  keep:
  Delete "$INSTDIR\Uninstall.exe"
  SetOutPath "$TEMP"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Streamlign.lnk"
  Delete "$DESKTOP\Streamlign.lnk"
  DeleteRegKey HKCU "${KEY}"
SectionEnd
