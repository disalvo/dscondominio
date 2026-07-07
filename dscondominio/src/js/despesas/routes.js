angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.despesas', {
                    url: "/despesas",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Despesas'
                    }
                })
                .state('app.despesas.listar', {
                    url: '/listar',
                    templateUrl: 'views/despesas/listar.html',
                    controller: DespesasController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/despesas/despesas.controller.js',
                                    'js/despesas/adicionar.controller.js',
                                    'js/services/despesas.service.js',
                                    'js/services/condominios.service.js',
                                    'js/services/usuarios.service.js',
                                    'js/services/categorias.service.js'
                                ]
                            });
                        }]
                    }
                });
        }
    ]
);
