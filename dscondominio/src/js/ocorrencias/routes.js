angular
    .module('app')
    .config(
        ['$stateProvider',
            function ($stateProvider) {
                $stateProvider
                    .state('app.ocorrencias', {
                        url: "/ocorrencias",
                        abstract: true,
                        template: '<ui-view></ui-view>',
                        ncyBreadcrumb: {
                            label: 'Ocorrências'
                        }
                    })
                    .state('app.ocorrencias.listar', {
                        url: '/listar',
                        templateUrl: 'views/ocorrencias/listar.html',
                        controller: OcorrenciasController,
                        params: {},
                        ncyBreadcrumb: {
                            label: 'Ocorrências registradas'
                        },
                        resolve: {
                            loadMyCtrl: ['$ocLazyLoad', function ($ocLazyLoad) {
                                return $ocLazyLoad.load({
                                    files: [
                                        'js/ocorrencias/ocorrencias.controller.js',
                                        'js/ocorrencias/adicionar.controller.js',
                                        'js/services/ocorrencias.service.js',
                                        'js/services/usuarios.service.js',
                                    ]
                                });
                            }]
                        }
                    })
                    .state('app.ocorrencias.correspondencias', {
                        url: '/correspondencias',
                        templateUrl: 'views/ocorrencias/correspondencias.html',
                        controller: OcorrenciasController,
                        params: {
                            tipo: 'correspondencia'
                        },
                        ncyBreadcrumb: {
                            label: 'Correspondências'
                        },
                        resolve: {
                            loadMyCtrl: ['$ocLazyLoad', function ($ocLazyLoad) {
                                return $ocLazyLoad.load({
                                    files: [
                                        'js/ocorrencias/ocorrencias.controller.js',
                                        'js/ocorrencias/adicionar.controller.js',
                                        'js/services/ocorrencias.service.js',
                                        'js/services/usuarios.service.js',
                                    ]
                                });
                            }]
                        }
                    })
                    .state('app.ocorrencias.editar', {
                        url: '/{codigo}',
                        templateUrl: 'views/ocorrencias/editar.html',
                        controller: OcorrenciasEditarController,
                        ncyBreadcrumb: {
                            label: 'Editar'
                        },
                        resolve: {
                            loadMyCtrl: ['$ocLazyLoad', function ($ocLazyLoad) {
                                return $ocLazyLoad.load({
                                    files: [
                                        'js/ocorrencias/editar.controller.js',
                                        'js/ocorrencias/ocorrenciaAlterarStatus.controller.js',
                                        'js/services/ocorrencias.service.js',
                                        'js/services/ocorrenciaAtualizacoes.service.js',
                                        'js/services/usuarios.service.js',
                                        'js/common/showImage.controller.js'
                                    ]
                                });
                            }]
                        }
                    })
                ;
            }]);
