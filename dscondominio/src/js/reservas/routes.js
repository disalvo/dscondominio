angular
    .module('app')
    .config(
        ['$stateProvider', '$urlRouterProvider', '$ocLazyLoadProvider', '$breadcrumbProvider',
        function($stateProvider, $urlRouterProvider, $ocLazyLoadProvider, $breadcrumbProvider) {
            $stateProvider
                .state('app.reservas', {
                    url: "/reservas",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Reservas'
                    }
                })
                .state('app.reservas.listar', {
                    url: '/listar',
                    templateUrl: 'views/reservas/listar.html',
                    controller: ReservasListarController,
                    ncyBreadcrumb: {
                        label: 'Listagem'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/reservas/reservas.controller.js',
                                    'js/services/reservas.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.reservas.listarAdm', {
                    url: '/listarAdm',
                    templateUrl: 'views/reservas/listarAdm.html',
                    controller: ReservasListarAdmController,
                    ncyBreadcrumb: {
                        label: 'Listagem'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/reservas/reservasAdm.controller.js',
                                    'js/services/reservas.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.reservas.reservar', {
                    url: '/reservas',
                    templateUrl: 'views/reservas/reservar.html',
                    controller: ReservasReservarController,
                    ncyBreadcrumb: {
                        label: 'Reservar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/reservas/reservar.controller.js',
                                    'js/services/reservas.service.js',
                                    'js/services/recursos.service.js',
                                    'js/services/usuarios.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.reservas.aguardando-vistoria', {
                    url: '/aguardando-vistoria',
                    templateUrl: 'views/reservas/aguardando-vistoria.html',
                    controller: ReservasAguardandoVisoriaController,
                    ncyBreadcrumb: {
                        label: 'Aguardando vistoria'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/reservas/reservasAguardandoVistoria.controller.js',
                                    'js/services/reservas.service.js',
                                ]
                            });
                        }]
                    }
                })
}]);
