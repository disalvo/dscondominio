angular.module('app')
    .controller('DocumentosOutrosController', DocumentosOutrosController);

DocumentosOutrosController.$injector = ['$state','$scope', 'DocumentosService', '$cookies', 'config', 'toaster', '$rootScope'];

function DocumentosOutrosController($state, $scope, DocumentosService, $cookies, config, toaster, $rootScope) {

    $scope.excluir = excluir;
    $scope.download = download;

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
        $scope.mainGridOptions = {
        dataSource: {
            transport: {
                read: function (options) {
                    let params = {
                        condominio: $cookies.get('condominio')
                    };

                    DocumentosService.GetList(params)
                        .then(function (r) {
                            options.success(r);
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
        scrollable: true,
        filterable: true,
        columns: [
            {
                field: "titulo",
                title: "Título",
                width: '250px',
                filterable: {
                    extra: false
                }
            },
            {
                field: "tipo.nome",
                title: "Tipo",
                width: '120px',
                filterable: {
                    extra: false
                }
            },
            {
                field: "condominio",
                title: "Condomínio",
                width: '200px',
                hidden: (!$rootScope.possuiPermissao(['A', 'S']))
            },
            {
                title: '',
                width: '200px',
                template:   '<button class="btn btn-sm btn-primary download-documento" ng-click="download(dataItem.id)">' +
                            '     <i class="fa fa-download"></i> Download' +
                            '</button> &nbsp;' +
                            '<button class="btn btn-sm btn-danger excluir-documento" ng-click="excluir(dataItem.id)" ng-show="possuiPermissao([\'A\', \'S\'])">' +
                            '     <i class="fa fa-times"></i> Excluir' +
                            '</button>'
            }
        ]
    };

    function excluir(documentoId) {
        if(confirm('Tem certeza que deseja excluir este documento?')) {
            DocumentosService.Delete(documentoId)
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

    function download(documentoId) {
        DocumentosService.Get(documentoId)
            .then(function (r) {
                let link = document.createElement('a');
                link.href = config.apiArquivos + r.arquivo;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
            });
    }
}