angular.module('app')
    .controller('AdicionarDocumentoController', AdicionarDocumentoController);

AdicionarDocumentoController.$injector = ['$state','$scope', 'DocumentosService', 'TipoDocumentoService', '$cookies', 'toaster', '$timeout', 'ArquivosService', 'blockUI', 'UsuariosService'];

function AdicionarDocumentoController($state, $scope, DocumentosService, $cookies, TipoDocumentoService, toaster, $timeout, ArquivosService, blockUI, UsuariosService) {

    $scope.enviar = enviar;
    $scope.getTipoNome = getTipoNome;
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.documento = {};
    $scope.tipos = [];
    $scope.uploadOptions = {
        async: {
            saveUrl: ArquivosService.GetUploadUrl(),
            autoUpload: true,
            withCredentials: false
        },
        upload: onUpload,
        select: onSelect,
        success: onSuccess,
        multiple: false,
        showFileList: true,
        validation: {
            allowedExtensions: [".pdf", ".xlsx", ".xls", '.doc', '.docx', '.txt', '.TXT', ".png", ".jpeg", ".jpg", '.gif'],
            maxFileSize: 52428800
        }
    };
    $scope.uploadOptionsImagemEmail = {
        select: onSelectImage,
        multiple: false,
        showFileList: true,
        validation: {
            allowedExtensions: [".png", ".jpeg", ".jpg", '.gif'],
            maxFileSize: 1048576
        }
    };
    $scope.enviando = false;

    init();

    function onUpload(e) {
        blockUI.start('Enviando arquivo...');

        e.data = {
            condominio: $scope.condominioId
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
        if(angular.isUndefined($scope.condominioId) || $scope.condominioId === '' || $scope.condominioId === null) {
            $timeout(function () {
                toaster.pop('error', "Documentos", "Selecione um condomínio." );
            }, 0);
            e.preventDefault();
            return false;
        }

        if($scope.uploadOptions.validation.allowedExtensions.indexOf(e.files[0].extension) === -1) {
            $timeout(function () {
                toaster.pop('error', "Documentos", "Arquivo inválido. São aceitas somentes as seguintes extensões: " +
                    $scope.uploadOptions.validation.allowedExtensions.join(', ') + "." );
            }, 0);
            e.preventDefault();
            return false;
        }
    }

    function onSelectImage(e) {
        if(angular.isUndefined($scope.condominioId) || $scope.condominioId === '' || $scope.condominioId === null) {
            $timeout(function () {
                toaster.pop('error', "Documentos", "Selecione um condomínio." );
            }, 0);
            e.preventDefault();
            return false;
        }

        if($scope.uploadOptionsImagemEmail.validation.allowedExtensions.indexOf(e.files[0].extension) === -1) {
            $timeout(function () {
                toaster.pop('error', "Imagem para email", "Arquivo inválido. São aceitas somentes as seguintes extensões: " +
                    $scope.uploadOptionsImagemEmail.validation.allowedExtensions.join(', ') + "." );
            }, 0);
            e.preventDefault();
            return false;
        }

        getBase64(e.files[0].rawFile);
    }

    function onSuccess(e) {
        $scope.documento.titulo = e.files[0].name.replace(e.files[0].extension, '');
        $scope.documento.arquivo_id = e.response.arquivo.id;

        $timeout(function () {
            blockUI.stop();
        }, 0);
    }

    function init() {
        TipoDocumentoService.GetList()
            .then(function (r) {
                $scope.tipos = r;
            });

        // carregando a lista de condominios que o usuário tem permissão
        if($scope.condominioId === null) {
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;
                }
            );
        }
    }

    function enviar() {
        $scope.enviando = true;
        $scope.documento.condominio_id = $scope.condominioId;
        blockUI.start('Cadastrando documento...');

        DocumentosService.Post($scope.documento)
            .then(
                function (r) {
                    $scope.documento = {};
                    $scope.condominioId = '';
                    limparArquivosUpload();
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('success', 'Documentos', "Documento cadastrado com sucesso.");
                    }, 0);
                },
                function (r) {
                    $scope.documento = {};
                    $scope.condominioId = '';
                    limparArquivosUpload();
                    $timeout(function () {
                        blockUI.stop();
                        $scope.enviando = false;
                        toaster.pop('error', "Documentos", "Falha ao cadastrar documento, tente novamente.");
                    }, 0);
                },
            );
    }

    function limparArquivosUpload() {
        let upload = $("#files").data("kendoUpload");
        let imagemEmail = $("#imagemEmail").data("kendoUpload");
        upload.clearAllFiles();
        imagemEmail.clearAllFiles();
    }

    function getBase64(file) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function () {
            $scope.documento.imagem_email = btoa(reader.result)
        };
        reader.onerror = function (error) {
            console.log('Error: ', error);
        }
    }

    function getTipoNome(tipoId) {
        if (!tipoId || !$scope.tipos) return '';
        const tipo = $scope.tipos.find(t => t.id === tipoId);
        return tipo ? tipo.slug : '';
    }

}
