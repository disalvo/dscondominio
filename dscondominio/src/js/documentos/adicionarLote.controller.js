angular.module('app')
    .controller('AdicionarDocumentoLoteController', AdicionarDocumentoLoteController);

AdicionarDocumentoLoteController.$injector = ['$state','$scope', 'DocumentosService', 'TipoDocumentoService', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService'];

function AdicionarDocumentoLoteController($state, $scope, DocumentosService, $cookies, TipoDocumentoService, toaster, $timeout, blockUI, UsuariosService) {
    $scope.tipos = [];
    $scope.uploadOptions = {
        async: {
            saveUrl: DocumentosService.GetUploadUrl(),
            autoUpload: false,
            withCredentials: false,
            batch: true
        },
        upload: onUpload,
        select: onSelect,
        success: onSuccess,
        multiple: true,
        showFileList: true,
        validation: {
            allowedExtensions: ['.txt', '.TXT']
        },
        localization: {
            clearSelectedFiles: "Limpar todos arquivos"
        }
    };
    $scope.enviando = false;

    function onUpload(e) {
        blockUI.start('Enviando arquivo...');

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
        if($scope.uploadOptions.validation.allowedExtensions.indexOf(e.files[0].extension) === -1) {
            $timeout(function () {
                toaster.pop('error', "Documentos", "Arquivo inválido. São aceitos somentes a(s) seguinte(s) arquivo(s): " +
                    $scope.uploadOptions.validation.allowedExtensions.join(', ') + "." );
            }, 0);
            return false;
        }
    }

    function onSuccess(e) {
        $timeout(function () {
            blockUI.stop();
        }, 0);
    }
}