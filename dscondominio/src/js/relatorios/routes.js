angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.relatorios', {
                    url: "/relatorios",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Relatórios'
                    }
                })
                .state('app.relatorios.reservas', {
                    url: '/reservas',
                    templateUrl: 'views/relatorios/reservas.html',
                    controller: RelatorioReservasController,
                    ncyBreadcrumb: {
                        label: 'Reservas'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/relatorios/reservas.controller.js',
                                    'js/services/relatorios.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.relatorios.reservas_calendario', {
                    url: '/reservas_calendario',
                    templateUrl: 'views/relatorios/reservas-calendario.html',
                    controller: RelatorioReservasCalendarioController,
                    ncyBreadcrumb: {
                        label: 'Reservas (Calendário)'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/relatorios/reservas-calendario.controller.js',
                                    'js/services/relatorios.service.js',
                                    'js/services/usuarios.service.js',
                                    'js/services/reservas.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.relatorios.despesas', {
                url: '/despesas',
                templateUrl: 'views/relatorios/despesas.html',
                controller: RelatorioDespesasController,
                ncyBreadcrumb: {
                    label: 'Despesas'
                },
                resolve: {
                    loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                        return $ocLazyLoad.load({
                            files: [
                                'js/relatorios/despesas.controller.js',
                                'js/services/relatorios.service.js',
                                'js/services/usuarios.service.js'
                            ]
                        });
                    }]
                }
            });
}]);
