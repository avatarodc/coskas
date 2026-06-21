@echo off
chcp 65001 >nul
echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║   COSKAS - Initialisation MySQL locale       ║
echo  ╚══════════════════════════════════════════════╝
echo.
echo  Connexion en root MySQL pour créer la base et l'utilisateur coskas...
echo.

set /p ROOT_PWD="Mot de passe root MySQL (vide = Entrée) : "

if "%ROOT_PWD%"=="" (
    mysql -u root < infra\init-mysql.sql
) else (
    mysql -u root -p%ROOT_PWD% < infra\init-mysql.sql
)

if %ERRORLEVEL% EQU 0 (
    echo.
    echo  [OK] Base 'coskas' et utilisateur 'coskas'/'coskas' crees.
    echo.
    set /p LOAD_DATA="  Charger les données initiales (sections, membres, users dev) ? [O/n] : "
    if /i not "%LOAD_DATA%"=="n" (
        if "%ROOT_PWD%"=="" (
            mysql -u root coskas < apps\coskas-be\coskas-web\src\main\resources\imports\coskas-data.sql
        ) else (
            mysql -u root -p%ROOT_PWD% coskas < apps\coskas-be\coskas-web\src\main\resources\imports\coskas-data.sql
        )
        echo.
        echo  [OK] Donnees initiales chargees ^(sections, membres, utilisateurs^).
        echo.
        echo  Comptes disponibles ^(mot de passe : Passer@123^) :
        echo    admin@coskas.sn            ADMIN       ^(portee nationale^)
        echo    tresorier@coskas.sn        TRESORIER   ^(portee nationale^)
        echo    superviseur@coskas.sn      SUPERVISEUR ^(portee nationale^)
        echo    collecteur.dk@coskas.sn    COLLECTEUR  ^(section Dakar^)
        echo    membre@coskas.sn           MEMBRE      ^(Ibrahima FALL^)
        echo    cheikh@coskas.sn           ADMIN       ^(aussi membre actif^)
    )
) else (
    echo.
    echo  [ERREUR] Impossible de se connecter. Verifiez que MySQL est demarré.
    echo  MySQL est peut-être dans : C:\Program Files\MySQL\MySQL Server 8.0\bin\
    echo  Ajoutez-le au PATH ou lancez depuis MySQL Command Line Client.
)

echo.
pause
