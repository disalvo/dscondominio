npm.install:
	docker compose exec frontend npm install $(filter-out $@,$(MAKECMDGOALS))

npm.run:
	docker compose exec frontend npm run $(filter-out $@,$(MAKECMDGOALS))

npm.update:
	docker compose exec frontend npm update $(filter-out $@,$(MAKECMDGOALS))

artisan:
	docker compose exec app_v2 php artisan $(filter-out $@,$(MAKECMDGOALS))

composer.install:
	docker compose exec app_v2 composer install

%:
	@:
