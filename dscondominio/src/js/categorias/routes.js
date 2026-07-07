angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.categorias', {
                    url: "/categorias",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Categorias'
                    }
                })
                .state('app.categorias.listar', {
                    url: '/listar',
                    templateUrl: 'views/categorias/listar.html',
                    controller: CategoriasController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/categorias/categorias.controller.js',
                                    'js/categorias/adicionar.controller.js',
                                    'js/services/categorias.service.js'
                                ]
                            });
                        }]
                    }
                });
        }
    ]
);
