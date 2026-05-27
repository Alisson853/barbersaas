@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

:: ══════════════════════════════════════════════════════════
::   BarberSaaS — Dev Server
::   Inicia o ambiente de desenvolvimento automaticamente
:: ══════════════════════════════════════════════════════════

set "PROJECT_DIR=%~dp0"
set "NODE_EXE=C:\Users\alisson.barbosa\Downloads\work\node.exe"
set "NPM_CLI=C:\Users\alisson.barbosa\Downloads\app\node_modules\npm\bin\npm-cli.js"
set "NPM_USERCONFIG=%USERPROFILE%\.npmrc"
set "NPM_CMD=%NODE_EXE% %NPM_CLI% --userconfig %NPM_USERCONFIG%"

:: Cores via ANSI (Windows 10+)
set "RESET=[0m"
set "CYAN=[96m"
set "GREEN=[92m"
set "YELLOW=[93m"
set "RED=[91m"
set "BOLD=[1m"
set "DIM=[2m"

cls
echo.
echo %CYAN%%BOLD%  ╔══════════════════════════════════════════════╗%RESET%
echo %CYAN%%BOLD%  ║   ✂  BarberSaaS — Ambiente de Desenvolvimento ║%RESET%
echo %CYAN%%BOLD%  ╚══════════════════════════════════════════════╝%RESET%
echo.

:: ── 1. Verificar Node.js ───────────────────────────────────
echo %DIM%  [1/4] Verificando Node.js...%RESET%
if not exist "%NODE_EXE%" (
    echo %RED%  ✗ Node.js não encontrado em:%RESET%
    echo %RED%    %NODE_EXE%%RESET%
    echo.
    echo %YELLOW%  Verifique se o node.exe está em:%RESET%
    echo %YELLOW%  C:\Users\alisson.barbosa\Downloads\work\%RESET%
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('"%NODE_EXE%" --version 2^>^&1') do set "NODE_VERSION=%%v"
echo %GREEN%  ✓ Node.js %NODE_VERSION% encontrado%RESET%

:: ── 2. Entrar na pasta do projeto ─────────────────────────
cd /d "%PROJECT_DIR%"
echo %GREEN%  ✓ Diretório: %PROJECT_DIR%%RESET%

:: ── 3. Verificar .env.local ────────────────────────────────
echo.
echo %DIM%  [2/4] Verificando .env.local...%RESET%
if not exist ".env.local" (
    if exist ".env.example" (
        echo %YELLOW%  ⚠ .env.local não encontrado. Criando a partir do .env.example...%RESET%
        copy ".env.example" ".env.local" >nul
        echo %GREEN%  ✓ .env.local criado!%RESET%
        echo.
        echo %YELLOW%  ┌─────────────────────────────────────────────────────────────┐%RESET%
        echo %YELLOW%  │  ATENÇÃO: Preencha o .env.local com suas credenciais!        │%RESET%
        echo %YELLOW%  │                                                               │%RESET%
        echo %YELLOW%  │  Variáveis obrigatórias:                                      │%RESET%
        echo %YELLOW%  │  • NEXT_PUBLIC_SUPABASE_URL                                   │%RESET%
        echo %YELLOW%  │  • NEXT_PUBLIC_SUPABASE_ANON_KEY                              │%RESET%
        echo %YELLOW%  │  • SUPABASE_SERVICE_ROLE_KEY                                  │%RESET%
        echo %YELLOW%  └─────────────────────────────────────────────────────────────┘%RESET%
        echo.
        echo %DIM%  Abrindo .env.local para edição...%RESET%
        start notepad ".env.local"
        echo.
        set /p "CONTINUE=  Pressione ENTER após preencher o .env.local para continuar... "
    ) else (
        echo %RED%  ✗ .env.example não encontrado. Recrie os arquivos do projeto.%RESET%
        pause
        exit /b 1
    )
) else (
    echo %GREEN%  ✓ .env.local encontrado%RESET%

    :: Verifica se as variáveis críticas estão preenchidas
    set "ENV_OK=1"
    findstr /i "SUPABASE_URL=https" ".env.local" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%  ⚠ NEXT_PUBLIC_SUPABASE_URL parece não estar configurado%RESET%
        set "ENV_OK=0"
    )
    findstr /i "SUPABASE_ANON_KEY=ey" ".env.local" >nul 2>&1
    if errorlevel 1 (
        echo %YELLOW%  ⚠ NEXT_PUBLIC_SUPABASE_ANON_KEY parece não estar configurado%RESET%
        set "ENV_OK=0"
    )
    if "!ENV_OK!"=="1" (
        echo %GREEN%  ✓ Variáveis de ambiente OK%RESET%
    ) else (
        echo %YELLOW%  → Edite o .env.local e preencha as credenciais do Supabase%RESET%
    )
)

:: ── 4. Verificar e instalar dependências ──────────────────
echo.
echo %DIM%  [3/4] Verificando dependências...%RESET%
if not exist "node_modules" (
    echo %YELLOW%  ⚠ node_modules não encontrado. Instalando dependências...%RESET%
    echo %DIM%  (isso pode levar alguns minutos na primeira vez)%RESET%
    echo.
    %NODE_EXE% %NPM_CLI% install --userconfig "%NPM_USERCONFIG%"
    if errorlevel 1 (
        echo.
        echo %RED%  ✗ Falha ao instalar dependências!%RESET%
        pause
        exit /b 1
    )
    echo %GREEN%  ✓ Dependências instaladas com sucesso!%RESET%
) else (
    :: Verifica se package.json foi modificado após node_modules
    for %%f in (package.json) do set "PKG_DATE=%%~tf"
    echo %GREEN%  ✓ node_modules encontrado%RESET%
    echo %DIM%    Para reinstalar: delete a pasta node_modules e rode novamente%RESET%
)

:: ── 5. Iniciar servidor de desenvolvimento ────────────────
echo.
echo %DIM%  [4/4] Iniciando servidor Next.js...%RESET%
echo.
echo %CYAN%  ╔══════════════════════════════════════════════╗%RESET%
echo %CYAN%  ║  🚀 Servidor iniciando em:                    ║%RESET%
echo %CYAN%  ║                                               ║%RESET%
echo %CYAN%  ║  → http://localhost:3000                       ║%RESET%
echo %CYAN%  ║  → http://localhost:3000/login                 ║%RESET%
echo %CYAN%  ║  → http://localhost:3000/admin/dashboard       ║%RESET%
echo %CYAN%  ║  → http://localhost:3000/super/dashboard       ║%RESET%
echo %CYAN%  ╚══════════════════════════════════════════════╝%RESET%
echo.
echo %DIM%  Pressione Ctrl+C para parar o servidor%RESET%
echo.

%NODE_EXE% %NPM_CLI% run dev --userconfig "%NPM_USERCONFIG%"

echo.
echo %YELLOW%  Servidor encerrado.%RESET%
pause
