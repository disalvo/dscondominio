.PHONY: up down db.migrate db.fresh bash db.bash logs install clear env

# Subir todos os containers em background
up:
	docker-compose up -d

# Derrubar todos os containers
down:
	docker-compose down

# Rodar as migrations do Laravel
db.migrate:
	docker-compose exec app php artisan migrate

# Derrubar as tabelas atuais e recriar a base de dados do zero + seeders
db.fresh:
	docker-compose exec app php artisan migrate:fresh --seed

# Correr apenas os seeders sem recriar as tabelas
db.seed:
	docker-compose exec app php artisan db:seed

# Acessar o terminal bash do container PHP/Laravel (app)
bash:
	docker-compose exec app sh

# Acessar o terminal do banco de dados MySQL diretamente
db.bash:
	docker-compose exec mysql mysql -u dscondominio_user -ppassword dscondominio_local

# Ver os logs de todos os containers em tempo real
logs:
	docker-compose logs -f

# Instalar ou atualizar as dependências do Composer
install:
	docker-compose exec app composer install

# Limpar todos os caches do Laravel (config, routes, views, app)
clear:
	docker-compose exec app php artisan optimize:clear

# Copiar o arquivo .env de exemplo, caso não exista
env:
	cp .env.example .env && docker-compose exec app php artisan key:generate

