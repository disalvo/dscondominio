# DSCondominio - Documentação do Projeto

O DSCondominio é uma aplicação web voltada para a gestão de condomínios. Ela possui interfaces voltadas para o gestor e para os condôminos, permitindo a administração completa das tarefas diárias e a comunicação transparente com os moradores.

## 1. Visão Geral
- **Painel do Gestor (Síndico/Admin):** Permite a gestão de tarefas diárias, upload de documentos, criação de áreas comuns (recursos), geração de relatórios e gestão de usuários/condôminos.
- **Painel do Condômino:** Oferece acesso à visualização de boletos, documentos disponibilizados, reservas de espaços/áreas comuns, enquetes e comunicados.

## 2. Arquitetura da Aplicação
O sistema foi construído utilizando uma arquitetura separada entre Frontend (Single Page Application) e Backend (API RESTful), ambos localizados dentro do diretório `/projects/dscondominio-old`.

### 2.1. Frontend (`dscondominio`)
- **Framework:** AngularJS (v1.x)
- **Estrutura de Pastas:** O código principal está em `src/`, abrangendo CSS, JS, Imagens, Views e arquivos de configuração (`gulpfile.js`, `package.json`, `bower` / `vendors`).
- **Principais Módulos (encontrados em `src/js/`):**
  - `boletos`
  - `categorias` e `classificados`
  - `condominios`
  - `dashboard`
  - `despesas`
  - `documentos` e `emails`
  - `enquetes`
  - `ocorrencias`
  - `recursos` e `reservas` (áreas comuns)
  - `relatorios`
  - `usuarios`

### 2.2. Backend / API (`dscondominio-api`)
- **Framework:** PHP com Lumen / Laravel
- **Infraestrutura:** Baseado em Docker (`docker-compose.yml`), rodando instâncias de Nginx, PHP-FPM, MySQL e Memcached.
- **Estrutura de Pastas:** O código da API está contido em `images/php/app/`.
- **Principais Controllers (encontrados em `app/Http/Controllers/`):**
  - `BoletosController.php`
  - `CategoriasController.php` & `ClassificadosController.php`
  - `CondominiosController.php`
  - `DashboardController.php`
  - `DespesasController.php`
  - `DocumentosController.php`
  - `EnquetesController.php`
  - `OcorrenciasController.php`
  - `RecursosController.php` e `ReservasController.php`
  - `RelatoriosController.php`
  - `UsuariosController.php` (e `PerfisController.php`)
  - Integrações como `IntegracaoAdcwinController.php`

---
*Este é um rascunho inicial gerado pela análise técnica estrutural da aplicação.*
