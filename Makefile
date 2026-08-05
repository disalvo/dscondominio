C_GREEN	= \033[0;32m
C_RED	= \033[0;31m
C_YELLOW= \033[1;33m
CYAN	= \033[0;36m
C_BLUE	= \033[0;34m
C_BOLD	= \033[1m
C_RESET	= \033[0m

help:
	@printf "$(C_BOLD)DS Condominio — Available Commands$(C_RESET)\n"
	@printf "$(C_BOLD)──────────────────────────────────────$(C_RESET)\n"
	@printf "\n"
	@printf "$(C_GREEN)Docker Compose$(C_RESET)\n"
	@printf "  $(C_BOLD)make up$(C_RESET)          Start all containers\n"
	@printf "  $(C_BOLD)make down$(C_RESET)        Stop all containers\n"
	@printf "  $(C_BOLD)make restart$(C_RESET)     Restart all containers\n"
	@printf "  $(C_BOLD)make build$(C_RESET)       Rebuild images\n"
	@printf "  $(C_BOLD)make logs$(C_RESET)        Tail container logs\n"
	@printf "  $(C_BOLD)make ps$(C_RESET)          List running containers\n"
	@printf "\n"
	@printf "$(C_BLUE)Backend (Laravel)$(C_RESET)\n"
	@printf "  $(C_BOLD)make artisan <cmd>$(C_RESET)  Run artisan command\n"
	@printf "  $(C_BOLD)make composer.install$(C_RESET) Install Composer deps\n"
	@printf "\n"
	@printf "$(C_BLUE)Frontend (React)$(C_RESET)\n"
	@printf "  $(C_BOLD)make npm.install <pkg>$(C_RESET) Install npm package\n"
	@printf "  $(C_BOLD)make npm.run <script>$(C_RESET)   Run npm script\n"
	@printf "  $(C_BOLD)make npm.update <pkg>$(C_RESET)   Update npm package\n"
	@printf "\n"
	@printf "$(CYAN)Mobile (Capacitor)$(C_RESET)\n"
	@printf "  $(C_BOLD)make cap.sync$(C_RESET)       Sync to all platforms\n"
	@printf "  $(C_BOLD)make cap.copy$(C_RESET)       Copy web assets\n"
	@printf "  $(C_BOLD)make ios.sync$(C_RESET)       Sync to iOS\n"
	@printf "  $(C_BOLD)make ios.build$(C_RESET)      Build iOS app\n"
	@printf "  $(C_BOLD)make ios.open$(C_RESET)       Open iOS in Xcode\n"
	@printf "  $(C_BOLD)make android.sync$(C_RESET)   Sync to Android\n"
	@printf "  $(C_BOLD)make android.build$(C_RESET)  Build Android app\n"
	@printf "  $(C_BOLD)make android.open$(C_RESET)   Open Android in Studio\n"
	@printf "  $(C_BOLD)make build.mobile$(C_RESET)   Build Android + iOS\n"

up:
	@printf "$(C_GREEN)🚀 Starting containers...$(C_RESET)\n"
	docker compose up -d
	@printf "$(C_GREEN)✔ All services are up and running!$(C_RESET)\n"
	@printf "$(CYAN)Frontend:  http://localhost:5173$(C_RESET)\n"
	@printf "$(CYAN)Backend:   http://localhost:8080$(C_RESET)\n"
	@printf "$(CYAN)Nginx v1:  http://localhost:8081$(C_RESET)\n"
	@printf "$(CYAN)MySQL:     localhost:3307$(C_RESET)\n"

down:
	@printf "$(C_RED)🛑 Stopping containers...$(C_RESET)\n"
	docker compose down
	@printf "$(C_RED)■ All services stopped.$(C_RESET)\n"

restart: down up

build:
	@printf "$(C_YELLOW)🔨 Building images...$(C_RESET)\n"
	docker compose build
	@printf "$(C_YELLOW)✔ Build complete!$(C_RESET)\n"

logs:
	@printf "$(CYAN)📋 Tailing logs (Ctrl+C to exit)...$(C_RESET)\n"
	docker compose logs -f

ps:
	@printf "$(CYAN)📊 Container status:$(C_RESET)\n"
	docker compose ps

npm.install:
	@printf "$(C_BLUE)📦 Installing npm packages...$(C_RESET)\n"
	docker compose exec frontend npm install $(filter-out $@,$(MAKECMDGOALS))

npm.run:
	@printf "$(C_BLUE)▶ Running npm script...$(C_RESET)\n"
	docker compose exec frontend npm run $(filter-out $@,$(MAKECMDGOALS))

npm.update:
	@printf "$(C_BLUE)🔄 Updating npm packages...$(C_RESET)\n"
	docker compose exec frontend npm update $(filter-out $@,$(MAKECMDGOALS))

artisan:
	@printf "$(C_BLUE)⚡ Running artisan command...$(C_RESET)\n"
	docker compose exec app_v2 php artisan $(filter-out $@,$(MAKECMDGOALS))

composer.install:
	@printf "$(C_BLUE)🎼 Installing Composer dependencies...$(C_RESET)\n"
	docker compose exec app_v2 composer install

cap.sync:
	@printf "$(C_BLUE)🔄 Syncing web app to native platforms...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync

cap.copy:
	@printf "$(C_BLUE)📋 Copying web assets to native platforms...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap copy

ios.sync:
	@printf "$(C_BLUE)🔄 Syncing web app to iOS...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync ios
	@printf "$(CYAN)📱 iOS project synced! Open with: make ios.open$(C_RESET)\n"

bump:
	@printf "$(C_BLUE)🔢 Bumping version...$(C_RESET)\n"
	docker compose exec -w /app frontend npm run bump

ios.build:
	@printf "$(C_YELLOW)🔨 Building iOS app...$(C_RESET)\n"
	@printf "$(C_BLUE)📦 Step 1: Building web app...$(C_RESET)\n"
	docker compose exec frontend npm run build
	@printf "$(C_BLUE)🔄 Step 2: Syncing to iOS...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync ios
	@printf "$(C_BLUE)🏗️  Step 3: Building iOS...$(C_RESET)\n"
	cd dscondominio-v2 && npx cap build ios
	@printf "$(C_GREEN)✅ iOS build complete!$(C_RESET)\n"

ios.open:
	@printf "$(C_BLUE)📱 Opening iOS project in Xcode...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap open ios

android.sync:
	@printf "$(C_BLUE)🔄 Syncing web app to Android...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync android
	@printf "$(CYAN)🤖 Android project synced! Open with: make android.open$(C_RESET)\n"

android.build:
	@printf "$(C_YELLOW)🔨 Building Android app...$(C_RESET)\n"
	@printf "$(C_BLUE)📦 Step 1: Building web app...$(C_RESET)\n"
	docker compose exec frontend npm run build
	@printf "$(C_BLUE)🔄 Step 2: Syncing to Android...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync android
	@printf "$(C_BLUE)🏗️  Step 3: Building Android (signed AAB)...$(C_RESET)\n"
	cd dscondominio-v2 && npx cap sync android && cd android && { [ -f keystore.env ] && set -a && . ./keystore.env && set +a; } && JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ./gradlew bundleRelease
	@printf "$(C_GREEN)✅ Android build complete! AAB at dscondominio-v2/android/app/build/outputs/bundle/release/$(C_RESET)\n"

android.open:
	@printf "$(C_BLUE)🤖 Opening Android project in Android Studio...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap open android

build.mobile:
	@printf "$(C_YELLOW)🔨 Building Android + iOS...$(C_RESET)\n"
	make bump
	@printf "$(C_BLUE)📦 Building web app...$(C_RESET)\n"
	docker compose exec frontend npm run build
	@printf "$(C_BLUE)🔄 Syncing to native platforms...$(C_RESET)\n"
	docker compose exec -w /app frontend npx cap sync
	@printf "$(C_BLUE)🏗️  Building Android (signed AAB)...$(C_RESET)\n"
	cd dscondominio-v2 && npx cap sync android && cd android && { [ -f keystore.env ] && set -a && . ./keystore.env && set +a; } && JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home ./gradlew bundleRelease
	@printf "$(C_BLUE)🏗️  Building iOS...$(C_RESET)\n"
	cd dscondominio-v2 && npx cap build ios
	@printf "$(C_GREEN)✅ Build complete!$(C_RESET)\n"

%:
	@:
