angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.condominios', {
                    url: "/condominios",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Condomínios'
                    }
                })
                /*.state('app.condominios.adicionar', {
                    url: '/adicionar',
                    templateUrl: 'views/condominios/adicionar.html',
                    controller: AdicionarCondominioController,
                    ncyBreadcrumb: {
                        label: 'Adicionar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/condominios/adicionar.controller.js',
                                    'js/services/condominios.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })*/
                .state('app.condominios.editar', {
                    url: '/{id}',
                    templateUrl: 'views/condominios/editar.html',
                    controller: EditarCondominioController,
                    ncyBreadcrumb: {
                        label: 'Editar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/condominios/adicionar.controller.js',
                                    'js/services/condominios.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.condominios.listar', {
                    url: '/listar',
                    templateUrl: 'views/condominios/listar.html',
                    controller: CondominiosController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/condominios/condominios.controller.js',
                                    'js/condominios/adicionar.controller.js',
                                    'js/services/condominios.service.js'
                                ]
                            });
                        }]
                    }
                });
}]);
