angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.classificados', {
                    url: "/classificados",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Classificados'
                    }
                })
                .state('app.classificados.listar', {
                    url: '/listar',
                    templateUrl: 'views/classificados/listar.html',
                    controller: ClassificadosController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/classificados/classificados.controller.js',
                                    'js/services/classificados.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.classificados.pendentes', {
                    url: '/pendentes',
                    templateUrl: 'views/classificados/pendentes.html',
                    controller: ClassificadosPendentesController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Anúncios Pendentes'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/classificados/classificadosPendentes.controller.js',
                                    'js/classificados/detalhes.controller.js',
                                    'js/services/classificados.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                });
}]);
