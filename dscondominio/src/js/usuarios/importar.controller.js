angular.module('app')
    .controller('ImportarController', ImportarController);

ImportarController.$injector = ['$state','$scope', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'config'];

function ImportarController($state, $scope, $cookies, toaster, $timeout, blockUI, UsuariosService, config) {

    $scope.importar = importar;
    $scope.downloadTemplate = downloadTemplate;

    $scope.usuariosImportacao = [];
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.condominios = [];

    init();

    function init() {
        $scope.optUpload = {
            async: {
                saveUrl: UsuariosService.UrlImportar(),
                autoUpload: true,
                withCredentials: false
            },
            showFileList: false,
            validation: {
                allowedExtensions: [".xls", ".xlsx"]
            },
            select: onSelect,
            upload: onUpload,
            success: onSuccess
        };

        $scope.optUploadAdcwin = {
            async: {
                saveUrl: UsuariosService.UrlImportar(),
                autoUpload: true,
                withCredentials: false
            },
            showFileList: false,
            validation: {
                allowedExtensions: [".txt"]
            },
            select: onSelect,
            upload: onUpload,
            success: onSuccess
        };

        carregarGridUsuariosParaImportacao();

        // carregando a lista de condominios que o usuário tem permissão
        if($scope.condominioId === null) {
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;
                }
            );
        }
    }

    function onSelect(e) {
    }

    function onUpload(e) {
        blockUI.start('Carregando planilha...');

        let xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState === 1) {
                    xhr.setRequestHeader("Authorization-Key", $cookies.get("sessionKey"));
                }
            });
        }
    }

    function onSuccess(e) {
        blockUI.stop();
        $scope.usuariosImportacao = e.response;

        $scope.$apply();

        let ds = new kendo.data.DataSource({
            data: $scope.usuariosImportacao,
            sort: [
                { field: "unidade", dir: "asc" },
            ],
            schema: {
                model: {
                    id: "id"
                }
            },
            pageSize: 20,
            batch: true
        });

        $("#grid").data("kendoGrid").setDataSource(ds);

        carregarGridUsuariosParaImportacao();
    }

    function carregarGridUsuariosParaImportacao() {
        $scope.optGridUsuariosParaImportacao = {
            toolbar: ["excel"],
            excel: {
                fileName: "UsuariosImportados.xlsx",
                allPages: true
            },
            columns: [
                {
                    width: '45px',
                    template: '<button class="btn btn-sm btn-danger" ng-click="excluir(dataItem.id)"><i class="fa fa-times"></i></button>'
                },
                {field: 'nome', title: 'Nome', width: '250px', filterable: { extra: false }},
                {field: 'email', title: 'Email', width: '200px', filterable: {extra: false}},
                {field: 'senha', title: 'Senha', width: '80px', filterable: { extra: false }},
                {field: 'unidade', title: 'Unidade', width: '90px', filterable: {extra: false}},
                {field: 'cpfCnpj', title: 'CPF/CNPJ', width: '100px', filterable: {extra: false}},
            ],
            height: 500,
            dataSource: new kendo.data.DataSource({}),
            editable: true,
            filterable: true,
            sortable: {
                mode: "multiple",
                allowUnsort: true,
                showIndexes: true
            },
            pageable: {
                input: false,
                numeric: false
            }
        };
    }

    function importar() {

        if ($scope.condominioId === null || angular.isUndefined($scope.condominioId) || $scope.condominioId === '') {
            toaster.pop('error', 'Importação de Usuários', 'É necessário selecionar o condomínio.');
            return false;
        }

        let dados = [];
        blockUI.start('Importando os usuários...');

        angular.forEach($('#grid').data('kendoGrid').dataSource.data(), function(r) {
            dados.push({
                nome: r.nome,
                senha: r.senha,
                unidade: r.unidade,
                email: r.email,
                cpfCnpj: r.cpfCnpj,
                condominio_id: $scope.condominioId
            });
        });

        UsuariosService.Importar(dados).then(
            function (r) {
                $scope.condominioId = null;
                $scope.usuariosImportacao = [];

                toaster.pop('success', 'Importação de Usuários', 'Importação realizada com sucesso.');
                blockUI.stop();
            },
            function (r) {
                toaster.pop('error', 'Importação de Usuários', 'Importação encontrou problemas, tente novamente.');
                blockUI.stop();
            }
        );
    }

    function downloadTemplate() {
        window.open(`${config.apiArquivos.replace('arquivos/', '')}/usuariosTemplate.xlsx`,'_blank');
    }
}