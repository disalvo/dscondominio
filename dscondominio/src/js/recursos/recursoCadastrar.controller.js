angular.module('app')
    .controller('RecursoCadastrarController', RecursoCadastrarController);

RecursoCadastrarController.$injector = ['$scope', 'close', 'id', 'condominioId', 'RecursosService', 'blockUI', 'toaster', '$cookies', 'DocumentosService'];

function RecursoCadastrarController($scope, close, id, condominioId, RecursosService, blockUI, toaster, $cookies, DocumentosService) {

    $scope.recurso = {
        horario_funcionamento: {
            inicio: null,
            fim: null
        }
    };
    $scope.termoCompromisso = [];
    $scope.tiposAgendamento = [
        {id: 'diario', titulo: 'Diário'},
        {id: 'horario', titulo: 'Horário'}
    ]
    $scope.optDateTimePicker = {
        interval: 60,
        min: new Date(2000, 0, 1, 6, 0, 0), //date part is ignored
        max: new Date(2000, 0, 1, 22, 0, 0) //date part is ignored
    };

    $scope.habilitarBotaoSalvar = habilitarBotaoSalvar;
    $scope.onChangeAgendamento = onChangeAgendamento;
    $scope.onChangeReservasLimitarQtde = onChangeReservasLimitarQtde;
    $scope.ok = ok;
    $scope.fechar = fechar;

    init();

    function init() {
        let params = {
            condominio: condominioId,
            tipo: 'termo_compromisso_reserva'
        };

        DocumentosService.ListSimple(params)
            .then(function (r) {
                $scope.termoCompromisso = r;
            });


        if(angular.isDefined(id)) {
            get(id);
        }
    }

    function ok() {
        if(angular.isDefined(id))
            editar(id);
        else
            cadastrar();
    };

    function fechar() {
        close(false, 500);
    };

    function get(id) {
        blockUI.start('Carregando...');

        RecursosService.Get(id).then(function (r) {
            if(r.error) {
                blockUI.stop();
                toaster.pop('error', "Erro!", "Falha ao carregar, tente novamente.");
                close(false, 500);
                return false;
            }

            $scope.recurso = r.entity;

            blockUI.stop();
        });
    }

    function editar(id) {
        blockUI.start('Editando...');

        $scope.recurso.condominio_id = parseInt(condominioId);

        RecursosService.Put(id, $scope.recurso).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Área comum editada com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao editar, tente novamente.");

            close(true, 500);
        });
    }

    function cadastrar() {
        blockUI.start('Cadastrando...');

        $scope.recurso.condominio_id = parseInt(condominioId);
        $scope.recurso.status = true;

        RecursosService.Post($scope.recurso).then(function (r) {
            blockUI.stop();
            if(!r.error)
                toaster.pop('success', "Aviso", "Área comum cadastrada com sucesso.");
            else
                toaster.pop('error', "Erro!", "Falha ao cadastrar, tente novamente.");

            close(true, 500);
        });
    }

    function habilitarBotaoSalvar() {
        return (
            angular.isDefined($scope.recurso.nome)
            && $scope.recurso.nome !== ''
            && $scope.recurso.nome.length >= 3
        );
    }

    function onChangeAgendamento() {
        if($scope.recurso.agendamento !== 'horaria') {
            $scope.recurso.horario_funcionamento = {
                inicio: null,
                fim: null
            };
        }
    }

    function onChangeReservasLimitarQtde() {
        if ($scope.recurso.config.reservasLimitarQtde === true) {
            $scope.recurso.config.reservasLimitePeriodo = 'semanal'
        }

        if ($scope.recurso.config.reservasLimitarQtde === false) {
            delete $scope.recurso.config.reservasLimitePeriodo
            delete $scope.recurso.config.reservasLimiteQtde
        }
    }
}