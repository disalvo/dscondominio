angular
    .module('app')
    .config(
        ['$stateProvider', '$urlRouterProvider', '$ocLazyLoadProvider', '$breadcrumbProvider',
        function($stateProvider, $urlRouterProvider, $ocLazyLoadProvider, $breadcrumbProvider) {
            $stateProvider
                .state('app.usuarios', {
                    url: "/usuarios",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Usuários'
                    }
                })
                .state('app.usuarios.listar', {
                    url: '/listagem',
                    templateUrl: 'views/usuarios/listar.html',
                    controller: UsuariosListagemController,
                    ncyBreadcrumb: {
                        label: 'Listagem'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/usuarios/listagem.controller.js',
                                    'js/usuarios/adicionar.controller.js',
                                    'js/services/usuarios.service.js',
                                    'js/common/yesno.controller.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.usuarios.importar', {
                    url: '/importar',
                    templateUrl: 'views/usuarios/importar.html',
                    controller: ImportarController,
                    ncyBreadcrumb: {
                        label: 'Importar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/usuarios/importar.controller.js',
                                    'js/services/usuarios.service.js',
                                    'js/services/condominios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.usuarios.atualizacaocadastral', {
                    url: '/atualizacaocadastral',
                    templateUrl: 'views/usuarios/atualizacaocadastral.html',
                    controller: AtualizacaoCadastralController,
                    ncyBreadcrumb: {
                        label: 'Atualização Cadastral'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/services/usuarios.service.js',
                                    'js/usuarios/atualizacaocadastral.controller.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.usuarios.meuperfil', {
                    url: '/meuperfil',
                    templateUrl: 'views/usuarios/meuperfil.html',
                    controller: MeuPerfilController,
                    ncyBreadcrumb: {
                        label: 'Meu Perfil'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/services/usuarios.service.js',
                                    'js/usuarios/meuperfil.controller.js',
                                ]
                            });
                        }]
                    }
                })
}]);
