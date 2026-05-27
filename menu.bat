@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

:: ══════════════════════════════════════════════════════════
::   BarberSaaS — Menu de Desenvolvimento
::   Menu interativo para gerenciar o ambiente local
:: ══════════════════════════════════════════════════════════

set "PROJECT_DIR=%~dp0"
set "NODE_EXE=C:\Users\alisson.barbosa\Downloads\work\node.exe"
set "NPM_CLI=C:\Users\alisson.barbosa\Downloads\app\node_modules\npm\bin\npm-cli.js"
set "NPM_USERCONFIG=%USERPROFILE%\.npmrc"
set "NODE=%NODE_EXE%"
set "NPM=%NODE_EXE% %NPM_CLI% --userconfig %NPM_USERCONFIG%"

set "RESET=[0m"
set "CYAN=[96m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "RED=[91m"
set "BOLD=[1m"
set "DIM=[2m"
set "BLUE=[94m"
set "MAGENTA=[95m"

cd /d "%PROJECT_DIR%"

:MENU
cls
echo.
echo %CYAN%%BOLD%  ╔═════════════════════════════════════════════════════╗%RESET%
echo %CYAN%%BOLD%  ║      ✂  BarberSaaS — Painel de Desenvolvimento       ║%RESET%
echo %CYAN%%BOLD%  ╚═════════════════════════════════════════════════════╝%RESET%
echo.

:: Status rápido
call :CHECK_STATUS
echo.

echo %BOLD%  Escolha uma opção:%RESET%
echo.
echo %GREEN%  [1]%RESET%  🚀  Iniciar servidor de desenvolvimento
echo %BLUE%  [2]%RESET%  📦  Instalar / atualizar dependências
echo %YELLOW%  [3]%RESET%  🔧  Configurar .env.local
echo %MAGENTA%  [4]%RESET%  🏗   Build de produção
echo %CYAN%  [5]%RESET%  🔍  Verificar ambiente (diagnóstico)
echo %RED%  [6]%RESET%  🗑   Limpar cache e node_modules
echo %DIM%  [7]%RESET%  📖  Abrir SETUP.md no bloco de notas
echo %DIM%  [0]%RESET%  ✕   Sair
echo.
set /p "CHOICE=  Digite o número: "

if "%CHOICE%"=="1" goto START_DEV
if "%CHOICE%"=="2" goto INSTALL
if "%CHOICE%"=="3" goto CONFIG_ENV
if "%CHOICE%"=="4" goto BUILD
if "%CHOICE%"=="5" goto DIAGNOSE
if "%CHOICE%"=="6" goto CLEAN
if "%CHOICE%"=="7" goto OPEN_DOCS
if "%CHOICE%"=="0" goto EXIT
echo %RED%  Opção inválida.%RESET% & timeout /t 1 >nul & goto MENU

:: ─────────────────────────────────────────────────────────
:CHECK_STATUS
echo %DIM%  Status atual:%RESET%
:: Node.js
if exist "%NODE_EXE%" (
    for /f "tokens=*" %%v in ('"%NODE_EXE%" --version 2^>^&1') do (
        echo %GREEN%  ✓%RESET% Node.js %%v
    )
) else (
    echo %RED%  ✗ Node.js não encontrado%RESET%
)
:: node_modules
if exist "node_modules" (
    echo %GREEN%  ✓%RESET% Dependências instaladas
) else (
    echo %YELLOW%  ⚠ Dependências não instaladas%RESET%
)
:: .env.local
if exist ".env.local" (
    findstr /i "SUPABASE_URL=https" ".env.local" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%  ⚠ .env.local existe mas Supabase não configurado%RESET%
    ) else (
        echo %GREEN%  ✓%RESET% .env.local configurado
    )
) else (
    echo %YELLOW%  ⚠ .env.local ausente%RESET%
)
exit /b

:: ─────────────────────────────────────────────────────────
:START_DEV
cls
echo.
echo %CYAN%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %CYAN%%BOLD%  ║   🚀 Iniciando servidor de desenvolvimento    ║%RESET%
echo %CYAN%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.

:: Verifica pré-requisitos
if not exist "node_modules" (
    echo %YELLOW%  ⚠ Dependências não instaladas. Instalando agora...%RESET%
    echo.
    %NPM% install
    if errorlevel 1 (
        echo %RED%  ✗ Falha na instalação!%RESET%
        pause & goto MENU
    )
)
if not exist ".env.local" (
    echo %YELLOW%  ⚠ Criando .env.local a partir do .env.example...%RESET%
    if exist ".env.example" (
        copy ".env.example" ".env.local" >nul
        echo %YELLOW%  → Preencha o .env.local com suas credenciais Supabase!%RESET%
        start notepad ".env.local"
        pause
    )
)

echo %CYAN%  URLs disponíveis após iniciar:%RESET%
echo.
echo %BOLD%  Landing:   %RESET%http://localhost:3000
echo %BOLD%  Login:     %RESET%http://localhost:3000/login
echo %BOLD%  Cadastro:  %RESET%http://localhost:3000/registrar
echo %BOLD%  Admin:     %RESET%http://localhost:3000/admin/dashboard
echo %BOLD%  Super:     %RESET%http://localhost:3000/super/dashboard
echo %BOLD%  Demo site: %RESET%http://localhost:3000/4zero
echo.
echo %DIM%  Ctrl+C para parar • Alterações salvas automaticamente (hot reload)%RESET%
echo.

%NPM% run dev
echo.
echo %YELLOW%  Servidor encerrado.%RESET%
pause & goto MENU

:: ─────────────────────────────────────────────────────────
:INSTALL
cls
echo.
echo %BLUE%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %BLUE%%BOLD%  ║   📦 Instalando dependências                  ║%RESET%
echo %BLUE%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.
echo %DIM%  Isso pode levar alguns minutos...%RESET%
echo.
%NPM% install
if errorlevel 1 (
    echo.
    echo %RED%  ✗ Falha na instalação! Verifique a conexão com a internet.%RESET%
) else (
    echo.
    echo %GREEN%  ✓ Dependências instaladas com sucesso!%RESET%
)
pause & goto MENU

:: ─────────────────────────────────────────────────────────
:CONFIG_ENV
cls
echo.
echo %YELLOW%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %YELLOW%%BOLD%  ║   🔧 Configurar .env.local                    ║%RESET%
echo %YELLOW%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.

if not exist ".env.local" (
    echo %YELLOW%  .env.local não existe. Criando a partir do .env.example...%RESET%
    if exist ".env.example" (
        copy ".env.example" ".env.local" >nul
        echo %GREEN%  ✓ .env.local criado!%RESET%
    ) else (
        echo %RED%  ✗ .env.example não encontrado!%RESET%
        pause & goto MENU
    )
) else (
    echo %GREEN%  ✓ .env.local já existe%RESET%
)

echo.
echo %BOLD%  Variáveis obrigatórias:%RESET%
echo.
echo %CYAN%  NEXT_PUBLIC_SUPABASE_URL%RESET%    → URL do projeto Supabase
echo %CYAN%  NEXT_PUBLIC_SUPABASE_ANON_KEY%RESET% → Chave pública anon
echo %CYAN%  SUPABASE_SERVICE_ROLE_KEY%RESET%   → Chave service_role (secreta!)
echo.
echo %BOLD%  Opções:%RESET%
echo.
echo %GREEN%  [1]%RESET%  Abrir .env.local no Bloco de Notas
echo %BLUE%  [2]%RESET%  Recricar do zero (sobrescreve o atual)
echo %DIM%  [0]%RESET%  Voltar
echo.
set /p "ENV_CHOICE=  Escolha: "

if "%ENV_CHOICE%"=="1" (
    start notepad ".env.local"
    echo %GREEN%  Arquivo aberto!%RESET%
    pause & goto MENU
)
if "%ENV_CHOICE%"=="2" (
    echo %YELLOW%  Sobrescrevendo .env.local com .env.example...%RESET%
    copy /y ".env.example" ".env.local" >nul
    echo %GREEN%  ✓ Recriado. Abrindo para edição...%RESET%
    start notepad ".env.local"
    pause & goto MENU
)
goto MENU

:: ─────────────────────────────────────────────────────────
:BUILD
cls
echo.
echo %MAGENTA%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %MAGENTA%%BOLD%  ║   🏗  Build de produção                       ║%RESET%
echo %MAGENTA%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.
echo %YELLOW%  ⚠ O build verifica erros de TypeScript e otimiza o código.%RESET%
echo %DIM%  Pode levar alguns minutos...%RESET%
echo.
%NPM% run build
if errorlevel 1 (
    echo.
    echo %RED%  ✗ Build falhou! Corrija os erros acima e tente novamente.%RESET%
) else (
    echo.
    echo %GREEN%  ✓ Build concluído com sucesso!%RESET%
    echo %DIM%  Para iniciar em modo produção: npm run start%RESET%
)
pause & goto MENU

:: ─────────────────────────────────────────────────────────
:DIAGNOSE
cls
echo.
echo %CYAN%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %CYAN%%BOLD%  ║   🔍 Diagnóstico do Ambiente                  ║%RESET%
echo %CYAN%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.

echo %BOLD%  Node.js:%RESET%
if exist "%NODE_EXE%" (
    for /f "tokens=*" %%v in ('"%NODE_EXE%" --version 2^>^&1') do echo    Versão: %%v
    echo    Caminho: %NODE_EXE%
    echo %GREEN%    Status: OK%RESET%
) else (
    echo %RED%    Status: NÃO ENCONTRADO%RESET%
)
echo.

echo %BOLD%  npm:%RESET%
if exist "%NPM_CLI%" (
    for /f "tokens=*" %%v in ('"%NODE_EXE%" "%NPM_CLI%" --version --userconfig "%NPM_USERCONFIG%" 2^>^&1') do echo    Versão: %%v
    echo %GREEN%    Status: OK%RESET%
) else (
    echo %RED%    Status: NÃO ENCONTRADO em %NPM_CLI%%RESET%
)
echo.

echo %BOLD%  Projeto (%PROJECT_DIR%):%RESET%
if exist "package.json"  (echo %GREEN%    ✓%RESET% package.json) else (echo %RED%    ✗ package.json%RESET%)
if exist "node_modules"  (echo %GREEN%    ✓%RESET% node_modules) else (echo %YELLOW%    ⚠ node_modules ^(rode Instalar^)%RESET%)
if exist ".env.local"    (echo %GREEN%    ✓%RESET% .env.local)   else (echo %YELLOW%    ⚠ .env.local ^(rode Configurar^)%RESET%)
if exist "next.config.mjs" (echo %GREEN%    ✓%RESET% next.config.mjs) else (echo %RED%    ✗ next.config.mjs%RESET%)
if exist "middleware.ts" (echo %GREEN%    ✓%RESET% middleware.ts) else (echo %RED%    ✗ middleware.ts%RESET%)
if exist "supabase\migrations" (echo %GREEN%    ✓%RESET% supabase/migrations) else (echo %RED%    ✗ supabase/migrations%RESET%)
echo.

echo %BOLD%  .env.local (variáveis):%RESET%
if exist ".env.local" (
    findstr /i "SUPABASE_URL=https"   ".env.local" >nul 2>&1 && echo %GREEN%    ✓%RESET% NEXT_PUBLIC_SUPABASE_URL || echo %YELLOW%    ⚠ NEXT_PUBLIC_SUPABASE_URL não configurado%RESET%
    findstr /i "SUPABASE_ANON_KEY=ey" ".env.local" >nul 2>&1 && echo %GREEN%    ✓%RESET% NEXT_PUBLIC_SUPABASE_ANON_KEY || echo %YELLOW%    ⚠ NEXT_PUBLIC_SUPABASE_ANON_KEY não configurado%RESET%
    findstr /i "SERVICE_ROLE_KEY=ey"  ".env.local" >nul 2>&1 && echo %GREEN%    ✓%RESET% SUPABASE_SERVICE_ROLE_KEY || echo %YELLOW%    ⚠ SUPABASE_SERVICE_ROLE_KEY não configurado%RESET%
    findstr /i "APP_URL=http"         ".env.local" >nul 2>&1 && echo %GREEN%    ✓%RESET% NEXT_PUBLIC_APP_URL || echo %DIM%    - NEXT_PUBLIC_APP_URL ^(opcional^)%RESET%
    findstr /i "MP_ACCESS_TOKEN="     ".env.local" >nul 2>&1 && echo %GREEN%    ✓%RESET% MP_ACCESS_TOKEN || echo %DIM%    - MP_ACCESS_TOKEN ^(opcional^)%RESET%
) else (
    echo %YELLOW%    Arquivo não existe%RESET%
)
echo.

pause & goto MENU

:: ─────────────────────────────────────────────────────────
:CLEAN
cls
echo.
echo %RED%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %RED%%BOLD%  ║   🗑  Limpeza do Ambiente                     ║%RESET%
echo %RED%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.
echo %YELLOW%  O que deseja limpar?%RESET%
echo.
echo %YELLOW%  [1]%RESET%  Limpar apenas .next (cache de build)
echo %RED%  [2]%RESET%  Limpar node_modules ^(reinstalação completa^)
echo %RED%  [3]%RESET%  Limpar tudo: .next + node_modules
echo %DIM%  [0]%RESET%  Cancelar
echo.
set /p "CLEAN_CHOICE=  Escolha: "

if "%CLEAN_CHOICE%"=="1" (
    echo %DIM%  Removendo .next...%RESET%
    if exist ".next" (rmdir /s /q ".next" & echo %GREEN%  ✓ .next removido%RESET%) else (echo %DIM%  .next não existe%RESET%)
    pause & goto MENU
)
if "%CLEAN_CHOICE%"=="2" (
    echo %YELLOW%  ⚠ Isso vai remover as dependências. Precisará instalar novamente!%RESET%
    set /p "CONFIRM=  Confirmar? [S/N]: "
    if /i "!CONFIRM!"=="S" (
        echo %DIM%  Removendo node_modules...%RESET%
        if exist "node_modules" (rmdir /s /q "node_modules" & echo %GREEN%  ✓ node_modules removido%RESET%) else (echo %DIM%  node_modules não existe%RESET%)
    ) else (
        echo %DIM%  Cancelado.%RESET%
    )
    pause & goto MENU
)
if "%CLEAN_CHOICE%"=="3" (
    echo %RED%  ⚠ Isso vai remover .next E node_modules!%RESET%
    set /p "CONFIRM=  Confirmar? [S/N]: "
    if /i "!CONFIRM!"=="S" (
        echo %DIM%  Removendo .next e node_modules...%RESET%
        if exist ".next"       (rmdir /s /q ".next"       & echo %GREEN%  ✓ .next removido%RESET%)
        if exist "node_modules" (rmdir /s /q "node_modules" & echo %GREEN%  ✓ node_modules removido%RESET%)
        echo %GREEN%  ✓ Limpeza concluída. Execute Instalar para reinstalar as dependências.%RESET%
    ) else (
        echo %DIM%  Cancelado.%RESET%
    )
    pause & goto MENU
)
goto MENU

:: ─────────────────────────────────────────────────────────
:OPEN_DOCS
if exist "SETUP.md" (
    start notepad "SETUP.md"
    echo %GREEN%  SETUP.md aberto!%RESET%
) else (
    echo %RED%  SETUP.md não encontrado.%RESET%
)
timeout /t 1 >nul & goto MENU

:: ─────────────────────────────────────────────────────────
:EXIT
cls
echo.
echo %CYAN%  Até logo! ✂%RESET%
echo.
timeout /t 1 >nul
exit /b 0
