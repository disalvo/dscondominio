angular.module('app')
.controller('OcorrenciasCadastrarController', OcorrenciasCadastrarController);

OcorrenciasCadastrarController.$injector = [
    '$scope', 'close', 'id', 'blockUI', 'toaster', 'OcorrenciasService', '$state', 'config', '$cookies', 'condominio',
    'tipo'
];

function OcorrenciasCadastrarController(
    $scope, close, id, blockUI, toaster, OcorrenciasService, $state, config, $cookies, condominio, tipo
) {

    $scope.perfil = $cookies.get('perfil');
    $scope.ocorrenciasTipo = config.ocorrenciasTipo;
    $scope.exibeDropdownTipoOcorrencia = ['A', 'S', 'Z'].includes($scope.perfil)
    $scope.unidades = [];

    $scope.ocorrencia = {
        tipo,
        unidade: '',
        data: moment().format('DD/MM/YYYY'),
        publica: false
    };

    $scope.ok = ok;
    $scope.fechar = fechar;
    $scope.onChangeOcorrenciaTipo = onChangeOcorrenciaTipo;

    let toasterTitle = "Ocorrência";

    init();

    function init() {
        $scope.dataOpt = {
            format: 'dd/MM/yyyy'
        };

        onChangeOcorrenciaTipo()
    }

    function ok() {
        if (!validarForm()) return false

        blockUI.start('Registrando ocorrência...');

        $scope.ocorrencia = {
            ...$scope.ocorrencia,
            condominio,
            status: 'aberta'
        };

        OcorrenciasService.Post($scope.ocorrencia).then(
            function (r) {
                blockUI.stop();
                toaster.pop('success', toasterTitle, "Ocorrência cadastrada com sucesso. Qualquer atualização será informada por email.");

                if ($scope.perfil === 'M') {
                    $state.go("app.ocorrencias.editar", {"codigo": r.codigo});
                }

                //close(true, 500);
                window.location.reload();
            },
            function () {
                toaster.pop('error', toasterTitle, "Falha ao cadastrar, tente novamente.");
            }
        );
    }

    function fechar() {
        close(false, 500);
    }

    function onChangeOcorrenciaTipo() {
        if ($scope.ocorrencia.tipo === 'correspondencia') {
            buscarUnidades()
        }
    }

    function buscarUnidades() {
        blockUI.start('Carregando...');
        OcorrenciasService.GetUnidades({condominio}).then(function(p) {
            $scope.unidades = p;
            blockUI.stop();
        });
    }

    function validarForm() {
        if (!angular.isDefined($scope.ocorrencia.tipo) || $scope.ocorrencia.tipo === '') {
            toaster.pop('error', toasterTitle, "Campo 'Tipo' obrigatório.");
            return false
        }

        if ($scope.ocorrencia.tipo === 'correspondencia') {
            if (!angular.isDefined($scope.ocorrencia.unidade) || $scope.ocorrencia.unidade === '') {
                toaster.pop('error', toasterTitle, "Campo 'Unidade' obrigatório.");
                return false
            }
        }

        if (
            !angular.isDefined($scope.ocorrencia.descricao)
            || $scope.ocorrencia.tipo === ''
            || $scope.ocorrencia.descricao.length < 10
        ) {
            toaster.pop('error', toasterTitle, "Campo 'Descrição' obrigatório.");
            return false
        }

        return true
    }
}