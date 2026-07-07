angular
    .module('app')
    .config(
        ['$stateProvider',
        function($stateProvider) {
            $stateProvider
                .state('app.enquetes', {
                    url: "/enquetes",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Enquetes'
                    }
                })
                .state('app.enquetes.listar', {
                    url: '/listar',
                    templateUrl: 'views/enquetes/listar.html',
                    controller: EnquetesController,
                    params: {
                    },
                    ncyBreadcrumb: {
                        label: 'Listar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/enquetes/enquetes.controller.js',
                                    'js/services/enquetes.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                });
}]);
