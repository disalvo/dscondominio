angular
    .module('app')
    .config(
        ['$stateProvider', '$urlRouterProvider', '$ocLazyLoadProvider', '$breadcrumbProvider',
        function($stateProvider, $urlRouterProvider, $ocLazyLoadProvider, $breadcrumbProvider) {
            $stateProvider
                .state('app.recursos', {
                    url: "/recursos",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Áreas comuns'
                    }
                })
                .state('app.recursos.listar', {
                    url: '/listar',
                    templateUrl: 'views/recursos/listar.html',
                    controller: RecursosController,
                    ncyBreadcrumb: {
                        label: 'Listagem'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/recursos/recursos.controller.js',
                                    'js/recursos/recursoCadastrar.controller.js',
                                    'js/recursos/recursoExcluir.controller.js',
                                    'js/services/recursos.service.js',
                                    'js/services/usuarios.service.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
}]);
