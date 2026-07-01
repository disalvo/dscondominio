angular.module('app')
    .controller('OcorrenciasController', OcorrenciasController);

OcorrenciasController.$injector = [
    '$state','$scope', 'OcorrenciasService', '$cookies', 'config', 'toaster', '$rootScope', 'ModalService',
    'UsuariosService', 'blockUI'
];

function OcorrenciasController(
    $state, $scope, OcorrenciasService, $cookies, config, toaster, $rootScope, ModalService, UsuariosService, blockUI
) {

    $scope.excluir = excluir;
    $scope.cadastrar = cadastrar;
    $scope.filtrar = filtrar;
    $scope.visualizar = visualizar;

    $scope.perfil = $cookies.get('perfil');
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominios = [];
    $scope.filtro = {
        condominio: parseInt(localStorage.getItem("ocorrencias_filtro_condominio")),
        tipo: $state.params.tipo
    };

    const toasterTitle = "Ocorrência"

    init();

    function init() {
        if (['S', 'M', 'Z', 'P'].includes($scope.perfil)) {
            initGridOcorrencias();
        }

        if ($scope.perfil === 'A') {
            initCondominios();
        }
    }

    function initCondominios() {
        blockUI.start();
        UsuariosService.GetCondominiosByEmpresaUsuario().then(
            function (r) {
                $scope.condominios = r;

                if($scope.condominios.length > 0 && $scope.filtro.condominio) {
                    filtrar();
                }

                blockUI.stop();
            }
        );
    }

    function initGridOcorrencias() {
        $scope.mainGridOptions = {
            toolbar: [
                {
                    name: 'adicionar',
                    template: '<a class="btn btn-primary btn-sm" style="color: white;" ng-click="cadastrar()">' +
                    '<i class="fa fa-plus"></i> Adicionar' +
                    '</a>'
                }
            ],
            dataSource: {
                transport: {
                    read: function (options) {
                        $scope.filtro['_'] = Date.now()

                        OcorrenciasService.GetList($scope.filtro)
                            .then(function (r) {
                                options.success(r.result);
                            });
                    }
                },
                schema: {
                    model: {
                        id: "id"
                    }
                },
                pageSize: 10
            },
            sortable: true,
            pageable: true,
            filterable: {
                extra: false
            },
            columns: [
                {
                    title: '',
                    width: 120,
                    template:   '<button class="btn btn-sm btn-primary" ng-click="visualizar(dataItem)">' +
                    '     <i class="fa fa-search"></i> Visualizar' +
                    '</button>'
                },
                {
                    field: "codigo",
                    title: "Código",
                    width: 120
                },
                {
                    field: "titulo",
                    title: "Ocorrência",
                },
                {
                    field: "tipoStr",
                    title: "Tipo",
                },
                {
                    field: "unidade",
                    title: "Unidade",
                    hidden: ($scope.perfil === 'M')
                },
                {
                    field: "data",
                    title: "Data",
                    width: 120
                },
                {
                    field: "statusStr",
                    title: "Status",
                    width: 200
                }
            ]
        };
    }

    function filtrar() {
        if(angular.isUndefined($scope.filtro.condominio) || $scope.filtro.condominio === '') {
            toaster.error(toasterTitle, 'Selecione um condomínio.');
            return false;
        }

        localStorage.setItem("ocorrencias_filtro_condominio", $scope.filtro.condominio);

        initGridOcorrencias();
    }

    function excluir(documentoId) {
        if(confirm('Tem certeza que deseja excluir este documento?')) {
            OcorrenciasService.Delete(documentoId)
                .then(function (r) {
                    if(!r.error) {
                        toaster.pop('success', "Aviso", "Documento excluído com sucesso.");

                        let grid = $('#grid').data("kendoGrid");
                        grid.dataSource.read();
                    }
                });
        }

        return false;
    }

    function visualizar(ocorrencia) {
        $state.go("app.ocorrencias.editar", {"codigo": ocorrencia.codigo});
    }

    function cadastrar() {
        let tipo = ''

        if ($scope.perfil === 'M') {
            tipo = 'ocorrencia'
        }

        if ($scope.perfil === 'P') {
            tipo = 'correspondencia'
        }

        ModalService.showModal({
            templateUrl: "views/ocorrencias/cadastrar.html",
            controller: "OcorrenciasCadastrarController",
            bodyClass: 'modal-primary',
            inputs: {
                id: undefined,
                condominio: $scope.filtro.condominio,
                tipo,
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if(result)
                    initGridOcorrencias();
            });
        });
    }
}