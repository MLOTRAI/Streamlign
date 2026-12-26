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
Var Updating      ; the program renews itself: only the progress is shown
!define MUI_PAGE_CUSTOMFUNCTION_PRE NotInUpdate
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_PRE NotInUpdate
!insertmacro MUI_PAGE_LICENSE "${LICENSE}"
!define MUI_PAGE_CUSTOMFUNCTION_PRE NotInUpdate
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE OwnFolder
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_PAGE_CUSTOMFUNCTION_PRE NotInUpdate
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
  ClearErrors
  ${GetOptions} $0 "/UPDATE" $1
  IfErrors +3
  StrCpy $Updating 1
  SetAutoClose true
FunctionEnd

Function NotInUpdate
  StrCmp $Updating 1 0 +2
  Abort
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

; The files of the program cannot be opened for writing while it runs. When the program renews itself it is just closing: wait up to 40 seconds.
!macro WaitClosed
  StrCpy $1 0
  again:
  IfFileExists "$INSTDIR\Streamlign.exe" 0 free
  ClearErrors
  FileOpen $0 "$INSTDIR\Streamlign.exe" a
  IfErrors busy
  FileClose $0
  IfFileExists "$INSTDIR\resources\bin\xtra-backend.exe" 0 free
  ClearErrors
  FileOpen $0 "$INSTDIR\resources\bin\xtra-backend.exe" a
  IfErrors 0 closed
  busy:
  IfSilent +2
  StrCmp $Updating 1 0 ask
  IntOp $1 $1 + 1
  IntCmp $1 80 ask
  Sleep 500
  Goto again
  ask:
  MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(RUNNING)" /SD IDCANCEL IDRETRY again
  SetErrorLevel 2
  Abort
  closed:
  FileClose $0
  free:
!macroend

Section
  !insertmacro WaitClosed
  ; everything is unpacked beside the old files first, so an interrupted update leaves a working program; settings are in "data" and stay
  RMDir /r "$INSTDIR\new.tmp"
  SetOutPath "$INSTDIR\new.tmp"
  File /r "${APP}\*.*"
  SetOutPath "$INSTDIR"
  FindFirst $4 $5 "$INSTDIR\new.tmp\*.*"
  swap:
  StrCmp $5 "" swapped
  StrCmp $5 "." next
  StrCmp $5 ".." next
  IfFileExists "$INSTDIR\$5\*.*" 0 +3
  RMDir /r "$INSTDIR\$5"
  Goto +2
  Delete "$INSTDIR\$5"
  Rename "$INSTDIR\new.tmp\$5" "$INSTDIR\$5"
  next:
  FindNext $4 $5
  Goto swap
  swapped:
  FindClose $4
  RMDir "$INSTDIR\new.tmp"
  ${GetParameters} $2
  ClearErrors
  ${GetOptions} $2 "/FOLDER" $3       ; a copy that was only extracted: renew its files and leave Windows alone
  IfErrors 0 installed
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
  WriteRegStr HKCU "Software\Classes\streamlign" "" "URL:Streamlign"
  WriteRegStr HKCU "Software\Classes\streamlign" "URL Protocol" ""
  WriteRegStr HKCU "Software\Classes\streamlign\shell\open\command" "" '"$INSTDIR\Streamlign.exe" -- "%1"'
  WriteRegDWORD HKCU "${KEY}" "EstimatedSize" ${SIZE}
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  installed:
  ClearErrors
  ${GetOptions} $2 "/RELAUNCH" $3
  IfErrors +2
  Exec '"$INSTDIR\Streamlign.exe"'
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
  DeleteRegKey HKCU "Software\Classes\streamlign"
SectionEnd
