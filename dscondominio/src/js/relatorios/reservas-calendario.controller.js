angular.module('app')
    .controller('RelatorioReservasCalendarioController', RelatorioReservasCalendarioController);

RelatorioReservasCalendarioController.$injector = ['$state','$scope', 'RelatoriosService', 'ReservasService', 'UsuariosService', '$cookies', 'config', 'blockUI'];

function RelatorioReservasCalendarioController($state, $scope, RelatoriosService, ReservasService, UsuariosService, $cookies, blockUI) {

    $scope.tituloCard = $state.current.ncyBreadcrumbLabel;
    $scope.condominioId = angular.isDefined($cookies.get('condominio')) ? $cookies.get('condominio') : null;
    $scope.data = new Date();
    $scope.areaId = '';
    $scope.calendarioOpt = {
        start: "year",
        depth: "year",
        format: 'MMMM yyyy'
    };
    $scope.condominios = [];
    $scope.areas = [];

    $scope.gerar = gerar;
    $scope.carregarCalendario = carregarCalendario;

    let calendar = null;

    init();

    function init() {
        // carregando a lista de condominios que o usuário tem permissão
        if($scope.condominioId === null) {
            blockUI.start('Carregando dados...');
            UsuariosService.GetCondominiosUsuario({usuario: $cookies.get('id')}).then(
                function (r) {
                    $scope.condominios = r.condominios;
                    blockUI.stop();
                }
            );
        }

        // Inicializar FullCalendar
        initCalendar();

        // Watch for changes in $scope.data and reload calendar
        $scope.$watch('data', function(newValue, oldValue) {
            if (newValue !== oldValue && newValue) {
                carregarCalendario();
            }
        });

        $scope.$watch('condominioId', function(newValue, oldValue) {
            if (newValue !== oldValue && newValue) {
                carregarCalendario();
            }
        });
    }

    function initCalendar() {
        calendar = $('#calendar').fullCalendar({
            header: {
                left: '',
                center: 'title',
                right: ''
            },
            defaultDate: $scope.data,
            locale: 'pt-br',
            editable: false,
            eventLimit: true,
            eventClick: function (event, jsEvent, view) {
                // Handle event click - show reservation details
                //showReservationDetails(event);
            },
            dayClick: function (date, jsEvent, view) {
                // Handle day click if needed
            },
            eventRender: function (event, element) {
                // Customize event appearance
                element.attr('title', event.description || event.title);
            }
        });
        carregarCalendario()
    }

    function carregarCalendario() {
        if (!$scope.data || !$scope.condominioId) {
            return;
        }

        blockUI.start('Carregando reservas...');

        let params = {
            condominio: $scope.condominioId,
            data: moment($scope.data).format('MM/YYYY'),
        };

        ReservasService.GetAdmList(params).then(
            function (response) {
                if (response) {
                    var events = formatReservasToEvents(response);

                    // Clear existing events and add new ones
                    $('#calendar').fullCalendar('removeEvents');
                    $('#calendar').fullCalendar('addEventSource', events);
                    $('#calendar').fullCalendar('gotoDate', $scope.data);
                }
                blockUI.stop();
            },
            function (error) {
                console.error('Erro ao carregar reservas:', error);
                blockUI.stop();
            }
        );
    }

    function formatReservasToEvents(reservas) {
        return reservas
            .filter(function(reserva) {
                return reserva.status === 'C';
            })
            .map(function(reserva) {
                const data = moment(reserva.data, 'DD/MM/YYYY');

                // Determine event color based on status
                var color = getEventColor(reserva.statusStr);

                return {
                    id: reserva.id,
                    title: `${reserva.recurso} - ${reserva.solicitante}`,
                    start: data.format('YYYY-MM-DD'),
                    end: data.format('YYYY-MM-DD'),
                    color: color,
                    description: 'Solicitante: ' + (reserva.solicitante) +
                            '\nÁrea: ' + (reserva.recurso) +
                            '\nSituação: ' + (reserva.statusStr),
                    reserva: reserva
                };
            });
    }

    function getEventColor(status) {
        switch(status && status.toLowerCase()) {
            case 'confirmada':
            case 'confirmado':
                return '#28a745'; // Green
            case 'pendente':
                return '#ffc107'; // Yellow
            case 'cancelada':
            case 'cancelado':
                return '#dc3545'; // Red
            case 'aguardando_vistoria':
                return '#17a2b8'; // Blue
            default:
                return '#6c757d'; // Gray
        }
    }

    function showReservationDetails(event) {
        // You can implement a modal or alert to show reservation details
        var reserva = event.reserva;
        var details = 'Detalhes da Reserva:\n\n';
        details += 'ID: ' + (reserva.id || 'N/A') + '\n';
        details += 'Área: ' + (reserva.area_nome || reserva.area || 'N/A') + '\n';
        details += 'Morador: ' + (reserva.morador_nome || reserva.usuario_nome || 'N/A') + '\n';
        details += 'Status: ' + (reserva.status || 'N/A') + '\n';
        details += 'Data: ' + moment(reserva.data_inicio || reserva.data_reserva).format('DD/MM/YYYY') + '\n';

        alert(details);
    }

    function gerar() {
        blockUI.start('Gerando relatório...');

        let params = {
            data: moment($scope.data).format('MM/YYYY'),
            condominio_id: $scope.condominioId
        };

        RelatoriosService.ReservasCalendario(params).then(
            function (r) {
                let download = $("<a>")
                    .attr("href", r.arquivo)
                    .attr("download", "RelatorioReservas.xlsx");
                $('body').append(download);
                download[0].click();
                download.remove();

                blockUI.stop();
            },
            function (e) {
                blockUI.stop();
            }
        );
    }
}
