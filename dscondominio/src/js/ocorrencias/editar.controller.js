angular.module('app')
.controller('OcorrenciasEditarController', OcorrenciasEditarController);

OcorrenciasEditarController.$injector = ['$scope', 'blockUI', 'toaster', 'OcorrenciasService', '$state',
    'OcorrenciaAtualizacoesService', 'ModalService', '$timeout', '$cookies', 'config'];

function OcorrenciasEditarController(
    $scope, blockUI, toaster, OcorrenciasService, $state, OcorrenciaAtualizacoesService, ModalService, $timeout,
    $cookies, config
) {

    $scope.habilitarBotaoAdicionarAtualizacao = habilitarBotaoAdicionarAtualizacao;
    $scope.enviarAtualizacao = enviarAtualizacao;
    $scope.alterarStatus = alterarStatus;
    $scope.alterarStatusResolvida = alterarStatusResolvida;
    $scope.expandirImagem = expandirImagem;

    $scope.ocorrencia = {};
    $scope.atualizacoes = [];
    $scope.atualizacao = {
        descricao: ''
    };
    $scope.isAdmin = ['S', 'A', 'Z'].includes($cookies.get('perfil'));
    $scope.urlArquivos = config.apiArquivos
    $scope.uploadOptions = {
        async: {
            saveUrl: OcorrenciasService.GetUploadUrl(),
            autoUpload: true,
            withCredentials: false
        },
        upload: onUpload,
        select: onSelect,
        success: onSuccess,
        multiple: true,
        showFileList: true,
        validation: {
            allowedExtensions: ['.jpeg', '.jpg', '.png', '.tiff', '.bmp', '.gif'],
            maxFileSize: 1048576
        }
    };

    let toasterTitle = "Ocorrência"
    let maximoArquivos = 3

    init();

    function init() {
        if($state.params.codigo === '') {
            toaster.error(toasterTitle, 'Ocorrência inválida.')
            $state.go("app.ocorrencias.listar")
        }

        blockUI.start('Carregando...')
        OcorrenciasService.Get($state.params.codigo).then((r) => {
            if (angular.isDefined(r.error) && r.error === true) {
                blockUI.stop()
                toaster.error(toasterTitle, r.message)
                $state.go("app.ocorrencias.listar")
                return false;
            }

            $scope.ocorrencia = r.ocorrencia

            initAtualizacoes()
            initAnexos()

            blockUI.stop()
        })
    }

    function onUpload(e) {
        blockUI.start('Enviando arquivos...');

        e.data = {
            ocorrenciaId: $scope.ocorrencia.id
        };

        let xhr = e.XMLHttpRequest;
        if (xhr) {
            xhr.addEventListener("readystatechange", function (e) {
                if (xhr.readyState === 1) {
                    xhr.setRequestHeader("Authorization-Key", $cookies.get("sessionKey"));
                }
            });
        }
    }

    function onSelect(e) {
        if (e.files.length > maximoArquivos) {
            $timeout(function () {
                toaster.pop('error', toasterTitle, `Máximo arquivos excedidos. Envie no máximo ${maximoArquivos} arquivos.`);
            }, 0);
            e.preventDefault();
            return false;
        }

        if($scope.uploadOptions.validation.allowedExtensions.indexOf(e.files[0].extension) === -1) {
            $timeout(function () {
                toaster.pop('error', toasterTitle, "Arquivo inválido. São aceitos somentes a(s) seguinte(s) arquivo(s): " +
                    $scope.uploadOptions.validation.allowedExtensions.join(', ') + "." );
            }, 0);
            e.preventDefault();
            return false;
        }
    }

    function onSuccess(e) {
        $timeout(function () {
            blockUI.stop()
            initAnexos()
        }, 0)
    }

    function initAtualizacoes() {
        blockUI.start('Carregando...')
        OcorrenciaAtualizacoesService.GetList({ocorrenciaId: $scope.ocorrencia.id}).then(r => {
            $scope.atualizacoes = r.data;
            blockUI.stop()
        });
    }

    function initAnexos() {
        blockUI.start('Carregando...')
        OcorrenciasService.GetAnexos($scope.ocorrencia.id).then(r => {
            $scope.anexos = r.data;
            blockUI.stop()
        });
    }

    function enviarAtualizacao() {
        blockUI.start('Registrando atualização...');

        $scope.atualizacao.ocorrenciaId = $scope.ocorrencia.id;

        OcorrenciaAtualizacoesService.Post($scope.atualizacao).then(
            function (r) {
                blockUI.stop();
                toaster.pop('success', toasterTitle, "Atualização enviada com sucesso.");
                $scope.atualizacao = {}
                initAtualizacoes()

                close(true, 500);
            },
            function () {
                toaster.pop('error', toasterTitle, "Falha ao cadastrar, tente novamente.");
            }
        );
    }

    function alterarStatus() {
        ModalService.showModal({
            templateUrl: "views/ocorrencias/alterarStatus.html",
            controller: "OcorrenciaAlterarStatusController",
            bodyClass: 'modal-primary',
            inputs: {
                id: $scope.ocorrencia.id
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {
                if (result) {
                    init();
                }
            });
        });
    }

    function alterarStatusResolvida() {
        blockUI.start('Alterando status...');

        const params = {
            id: $scope.ocorrencia.id,
            status: 'resolvida'
        }

        OcorrenciasService.AlterarStatus(params).then(
            function (r) {
                blockUI.stop()
                toaster.pop('success', toasterTitle, "Ocorrência alterada com sucesso.")
                init()
            },
            function () {
                toaster.pop('error', toasterTitle, "Falha ao realizar operação solicitada, tente novamente.")
            }
        );
    }

    function expandirImagem(imagem) {
        ModalService.showModal({
            templateUrl: "views/common/showImage.html",
            controller: "ShowImageController",
            bodyClass: 'modal-primary',
            inputs: {
                image: imagem
            }
        }).then(function(modal) {
            modal.element.modal();
            modal.close.then(function(result) {});
        });
    }

    function habilitarBotaoAdicionarAtualizacao() {
        return (
            angular.isDefined($scope.atualizacao.descricao)
            && $scope.atualizacao.descricao !== ''
            && $scope.atualizacao.descricao.length >= 10
        );
    }
}