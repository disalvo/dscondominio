angular.module('app')
    .controller('ReservasReservarController', ReservasReservarController);

ReservasReservarController.$injector = ['$state','$scope', 'ReservasService', 'RecursosService', '$cookies', 'toaster', '$timeout', 'blockUI', 'UsuariosService', 'config'];

function ReservasReservarController($state, $scope, ReservasService, RecursosService, $cookies, toaster, $timeout, blockUI, UsuariosService, config) {

    $scope.reserva = {};
    $scope.recursos = [];
    $scope.condominios = [];
    $scope.unidades = [];
    $scope.datasDesabilitadas = [];
    $scope.datasDesabilitadasHorario = [];
    $scope.dataSelecionada = new Date();
    $scope.calendarOptions = {};
    $scope.condominioSelecionado = angular.isDefined($cookies.get('condominio'))
        ? $cookies.get('condominio')
        : null;
    $scope.recursoSelecionado = null;
    $scope.dataSelecionada = null;
    $scope.horarioSelecionado = null;
    $scope.optTimePicker = {};
    $scope.unidadesOpt = {
        placeholder: "Selecione uma unidade",
        dataTextField: "unidade",
        dataValueField: "id",
        ignoreCase: true,
        filter: "contains",
        suggest: true,
        autoBind: true,
        clearButton: true,
        dataSource: []
    };
    $scope.showTermoAceite = false;

    let perfil = $cookies.get('perfil')
    let datasDesabilitadas = [];
    let solicitarAceite = false;

    $scope.selecionarRecurso = selecionarRecurso;
    $scope.onSelectCondominio = onSelectCondominio;
    $scope.enviar = enviar;
    $scope.downloadTermo = downloadTermo;

    init();

    function init() {
        // Lista de condominios para usuário administrador
        if(perfil === 'A') {
            blockUI.start('Carregando...');
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;
                    blockUI.stop();
                }
            );
        }

        if(['Z', 'S'].includes(perfil)) {
            buscarUnidades();
        }

        if(perfil === 'M') {
            setup();
        }

        // Para usuários que já tem o condomínio selecionado via cookie
        if ($scope.condominioSelecionado !== null) {
            buscarRecursos();
        }
    }

    function initCalendar() {
        let minDate = moment();
        let maxDate = moment().add(90, 'days');

        $scope.optDatePicker = {
            min: minDate.toDate(),
            max: maxDate.toDate(),
            change: function() {
                var value = this.value();
                if(value !== null && $scope.recursoSelecionado.agendamento === 'horario') {
                    initTimePicker();
                }
            }
        };

        buscarDatasIndisponiveis();
    }

    function initTimePicker() {
        let datas = gerarHorariosDisponiveis();

        var timepicker = angular.element("#timePicker").data("kendoTimePicker");

        timepicker.setOptions({
            interval: 60,
            dates: datas
        });
    }

    function initComboUnidades() {
        $scope.unidadesOpt.dataSource = $scope.unidades;
    }

    function setup() {
        ReservasService.Setup()
            .then(function (r) {
                solicitarAceite = r.solicitarAceite;
            });
    }

    function onSelectCondominio() {
        $scope.recursos = [];
        $scope.unidades = [];
        initComboUnidades();

        if ($scope.condominioSelecionado !== null) {
            buscarUnidades();
            buscarRecursos();
        }
    }

    function selecionarRecurso() {
        $scope.recursoSelecionado = $scope.recursos.filter((r) => {
            return r.id === $scope.reserva.recurso_id;
        });

        if($scope.recursoSelecionado.length === 1) {
            $scope.recursoSelecionado = $scope.recursoSelecionado[0];
            if (typeof $scope.recursoSelecionado.config === 'string') {
                $scope.recursoSelecionado.config = JSON.parse($scope.recursoSelecionado.config);
            }

            $scope.showTermoAceite = solicitarAceite
                && $scope.recursoSelecionado.arquivo !== null
                && $scope.recursoSelecionado.arquivo !== '';
        }

        initCalendar();
        /*buscarDatasIndisponiveis();*/
    }

    function buscarUnidades() {
        blockUI.start('Carregando...');
        ReservasService.GetUnidadesParaReservas({condominio: $scope.condominioSelecionado}).then(function(p) {
            $scope.unidades = p;
            initComboUnidades();
            blockUI.stop();
        });
    }

    function buscarRecursos() {
        blockUI.start('Carregando...');
        let params = {
            condominio: $scope.condominioSelecionado
        };

        RecursosService.GetList(params).then(function (r) {
            $scope.recursos = r.result;
            blockUI.stop();
        });
    }

    function buscarDatasIndisponiveis() {
        blockUI.start('Buscando datas disponíveis...');

        let dataSelecionada = moment($scope.optDatePicker.value);
        let params = {
            recurso: $scope.reserva.recurso_id,
            data: dataSelecionada.format('YYYY-MM')
        };

        ReservasService.BuscarDatasIndisponiveis(params)
            .then(function (r) {
                blockUI.stop();
                
                if(r.length > 0) {
                    desabilitarDatas(r);
                }
            });
    }

    function desabilitarDatas(r) {
        if($scope.recursoSelecionado.agendamento === 'diario') {
            $scope.datasDesabilitadas = [];

            angular.forEach(r, function(v) {
                let data = moment(v, 'YYYY-MM-DD');
                $scope.datasDesabilitadas.push(data.toDate());
            });
            $scope.optDatePicker.disableDates = $scope.datasDesabilitadas;
        }

        if($scope.recursoSelecionado.agendamento === 'horario') {
            $scope.datasDesabilitadasHorario = [];

            angular.forEach(r, function(v) {
                let data = moment(v, 'YYYY-MM-DD HH:ii');
                $scope.datasDesabilitadasHorario.push(`${data.format('YYYY')}-${data.format('MM')}-${data.format('DD')}-${data.format('H')}`);
            });
        }
    }

    function gerarHorariosDisponiveis() {
        let horario = $scope.recursoSelecionado.config.horario_funcionamento;
        horarioInicio = parseInt(horario.inicio.replace(':00', ''));
        horarioFim = parseInt(horario.fim.replace(':00', ''));

        let horarios = [];
        let data = moment($scope.dataSelecionada);

        while (horarioInicio <= horarioFim) {
            let strBusca = `${data.format('YYYY')}-${data.format('MM')}-${data.format('DD')}-${horarioInicio}`;
            if($scope.datasDesabilitadasHorario.indexOf(strBusca) === -1) {
                horarios.push(new Date(data.format('YYYY'), data.format('MM'), data.format('DD'), horarioInicio, 0));
            }

            horarioInicio++;
        }

        if(horarios.length === 0) {
            toaster.info('Reservas', 'Não existem horários disponíveis para o dia selecionado.')
        }

        return horarios;
    }

    function enviar() {
        if (!validarDados()) {
            return false
        }
        blockUI.start('Efetuando reserva...');
        $scope.enviando = true;

        let dataSelecionada = moment($scope.dataSelecionada);
        let params = {
            recurso: $scope.reserva.recurso_id,
            data: dataSelecionada.format('YYYY-MM-DD')
        };

        if($scope.recursoSelecionado.agendamento === 'horario') {
            let horarioSelecionado = moment($scope.horarioSelecionado);
            params.horario = horarioSelecionado.format('HH:mm');
        }

        if(['A', 'Z'].indexOf(perfil) !== -1) {
            params.solicitante = $scope.reserva.solicitante;
        }

        ReservasService.Post(params)
            .then(function (r) {
                $scope.enviando = false;
                blockUI.stop();

                if (angular.isDefined(r.error) && r.error === true) {
                    toaster.error("Reservas", r.msg);
                    return false;
                }

                toaster.pop('success', "Reservas", "Reserva enviada e aguardando aprovação. Você será notificado(a) por email.");
                $scope.reserva = {};
                $scope.dataSelecionada = null;
                $scope.horarioSelecionado = null;
                $scope.recursoSelecionado = null;
            });
    }

    function validarDados() {
        if ($scope.reserva.recurso_id === undefined || $scope.reserva.recurso_id === '') {
            toaster.pop('error', "Reservas", "A área comum é obrigatória");
            return false
        }
        if ($scope.dataSelecionada === undefined || $scope.dataSelecionada === '' || $scope.dataSelecionada === null) {
            toaster.pop('error', "Reservas", "A data é obrigatória");
            return false
        }
        if ($scope.showTermoAceite && ($scope.reserva.aceite === undefined || $scope.reserva.aceite === '' || $scope.reserva.aceite === false)) {
            toaster.pop('error', "Reservas", "É necessário aceitar o termo de responsabilidade");
            return false
        }

        return true
    }

    function downloadTermo() {
        const arquivo = $scope.recursoSelecionado.arquivo;
        window.open(`${config.apiArquivos.replace('arquivos/', '')}${arquivo}`,'_blank');
    }
}
