angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.boletos', {
                    url: "/boletos",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Boletos'
                    }
                })
                .state('app.boletos.listar', {
                    url: '/listar',
                    templateUrl: 'views/boletos/listar.html',
                    controller: BoletosController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/boletos/boletos.controller.js',
                                    'js/services/boletos.service.js'
                                ]
                            });
                        }]
                    }
                }).state('app.boletos.admListagem', {
                    url: '/admListagem',
                    templateUrl: 'views/boletos/admListagem.html',
                    controller: BoletosAdmController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/boletos/boletosAdm.controller.js',
                                    'js/services/boletos.service.js',
                                    'js/services/usuarios.service.js'
                                ]
                            });
                        }]
                    }
                });
}]);
