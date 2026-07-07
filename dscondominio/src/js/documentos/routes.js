angular
    .module('app')
    .config(
        ['$stateProvider', '$urlRouterProvider', '$ocLazyLoadProvider', '$breadcrumbProvider',
        function($stateProvider, $urlRouterProvider, $ocLazyLoadProvider, $breadcrumbProvider) {
            $stateProvider
                .state('app.documentos', {
                    url: "/documentos",
                    abstract: true,
                    template: '<ui-view></ui-view>',
                    ncyBreadcrumb: {
                        label: 'Documentos'
                    }
                })
                .state('app.documentos.adicionar', {
                    url: '/adicionar',
                    templateUrl: 'views/documentos/adicionar.html',
                    controller: AdicionarDocumentoController,
                    ncyBreadcrumb: {
                        label: 'Adicionar'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/adicionar.controller.js',
                                    'js/services/documentos.service.js',
                                    'js/services/tipoDocumento.service.js',
                                    'js/services/arquivos.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.adicionarLote', {
                    url: '/adicionarLote',
                    templateUrl: 'views/documentos/adicionarLote.html',
                    controller: AdicionarDocumentoLoteController,
                    ncyBreadcrumb: {
                        label: 'Adicionar em lote'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/adicionarLote.controller.js',
                                    'js/services/documentos.service.js',
                                    'js/services/tipoDocumento.service.js',
                                    'js/services/arquivos.service.js',
                                    'js/services/usuarios.service.js',
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.atas', {
                    url: '/atas',
                    templateUrl: 'views/documentos/balancetes.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'ata'
                    },
                    ncyBreadcrumb: {
                        label: 'Atas'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.balancetes', {
                    url: '/balancetes',
                    templateUrl: 'views/documentos/balancetes.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'balancete'
                    },
                    ncyBreadcrumb: {
                        label: 'Balancetes'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.comunicados', {
                    url: '/comunicados',
                    templateUrl: 'views/documentos/comunicados.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'comunicado'
                    },
                    ncyBreadcrumb: {
                        label: 'Comunicados'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.contratos', {
                    url: '/contratos',
                    templateUrl: 'views/documentos/contratos.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'contratos'
                    },
                    ncyBreadcrumb: {
                        label: 'Contratos'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                }).state('app.documentos.convencao', {
                    url: '/convencao',
                    templateUrl: 'views/documentos/convencao.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'convencao'
                    },
                    ncyBreadcrumb: {
                        label: 'Convenção'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.extratoDiario', {
                    url: '/extrato-diario',
                    templateUrl: 'views/documentos/extratosDiarios.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'extrato_diario'
                    },
                    ncyBreadcrumb: {
                        label: 'Extrato diário'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.regulamentoInterno', {
                    url: '/regulamento-interno',
                    templateUrl: 'views/documentos/regulamentoInterno.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'regulamento_interno'
                    },
                    ncyBreadcrumb: {
                        label: 'Regulamento interno'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.pastas', {
                    url: '/pastas',
                    templateUrl: 'views/documentos/pastas.html',
                    controller: DocumentosController,
                    params: {
                        tipo: 'pastas'
                    },
                    ncyBreadcrumb: {
                        label: 'Pastas'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentos.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
                .state('app.documentos.outros', {
                    url: '/outros',
                    templateUrl: 'views/documentos/outros.html',
                    controller: DocumentosOutrosController,
                    ncyBreadcrumb: {
                        label: 'Outros'
                    },
                    resolve: {
                        loadMyCtrl: ['$ocLazyLoad', function($ocLazyLoad) {
                            return $ocLazyLoad.load({
                                files: [
                                    'js/documentos/documentosOutros.controller.js',
                                    'js/documentos/renomearDocumento.controller.js',
                                    'js/services/documentos.service.js'
                                ]
                            });
                        }]
                    }
                })
}]);
