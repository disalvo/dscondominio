<?php

namespace App\Http\Controllers;

use App\Managers\RelatorioManager;
use App\Models\Despesa;
use App\Models\Reserva;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Condominio;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class RelatoriosController extends Controller {

    protected $estiloDestacado = [
        'fill' => [
            'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
            'startColor' => [
                'rgb' => 'F3F3F3',
            ],
        ],
    ];

    public function __construct()
    {
        $this->middleware('auth:api');
    }

    public function reservas(Request $request)
    {
        try {
            if($request->get('data') === null)
                throw new \Exception('Data não informada.');

            if($request->get('condominio_id') === null)
                throw new \Exception('Condomínio não informado.');

            $condominio = Condominio::find($request->get('condominio_id'));

            $dataInicial = \DateTime::createFromFormat('d/m/Y', '01/' . $request->get('data'));
            $dataInicial->setTime(0, 0, 0);
            $dataFinal = clone $dataInicial;
            $dataFinal->modify('last day of this month');

            $reservas = Reserva::getReservas($request->get('condominio_id'), $dataInicial, $dataFinal);

            $excel = new Spreadsheet();

            $excel->setActiveSheetIndex(0);

            $excel->getActiveSheet()->SetCellValue('A1', $condominio->nome);
            $excel->getActiveSheet()->SetCellValue('A2', 'Relatório de reservas - ' . $dataInicial->format('d/m/Y') . ' à ' . $dataFinal->format('d/m/Y'));

            $excel->getActiveSheet()->SetCellValue('A4', 'Data');
            $excel->getActiveSheet()->SetCellValue('B4', 'Área comum');
            $excel->getActiveSheet()->SetCellValue('C4', 'Solicitante');
            $excel->getActiveSheet()->SetCellValue('E4', 'Unidade');
            $excel->getActiveSheet()->SetCellValue('F4', 'Solicitado em');
            $excel->getActiveSheet()->getStyle('A4:F4')->applyFromArray($this->estiloDestacado);

            $i = 5;

            foreach($reservas as $r) {
                $excel->getActiveSheet()->SetCellValue('A'.$i, $r->data);
                $excel->getActiveSheet()->SetCellValue('B'.$i, $r->recurso);
                $excel->getActiveSheet()->SetCellValue('C'.$i, $r->solicitante);
                $excel->getActiveSheet()->SetCellValue('E'.$i, $r->unidade);
                $excel->getActiveSheet()->SetCellValue('F'.$i, $r->solicitado_em);
                $i++;
            }

            $excel->createSheet();
            $reader = new Xlsx($excel);

            ob_end_clean();
            ob_start();
            $reader->save('php://output');
            $excelData = ob_get_contents();
            ob_end_clean();

            return response()->json([
                'error' => false,
                'arquivo' => "data:application/vnd.ms-excel;base64,".base64_encode($excelData),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ], 500);
        }
    }

    public function reservasCalendario(Request $request)
    {
        try {
            if($request->get('data') === null)
                throw new \Exception('Data não informada.');

            if($request->get('condominio_id') === null)
                throw new \Exception('Condomínio não informado.');

            $condominio = Condominio::find($request->get('condominio_id'));
            $recursos = $condominio->recursos()->orderBy('nome', 'asc')->get();

            $dataInicial = \DateTime::createFromFormat('d/m/Y', '01/' . $request->get('data'));
            $dataInicial->setTime(0, 0, 0);
            $dataFinal = clone $dataInicial;
            $dataFinal->modify('last day of this month');
            // Default por letra de A a Z
            $blocosLetras = range('A', 'Z');
            $isConfigBlocosDefined = array_key_exists('blocos', $condominio->config) && !empty($condominio->config['blocos']);
            // Se o condomínio tiver parametrizado os blocos, iremos sobreescrever o default
            if ($isConfigBlocosDefined) {
                $blocosLetras = [];
                foreach ($condominio->config['blocos'] as $bloco) {
                    $indice = (int) $bloco['numero'];
                    $blocosLetras[$indice-1] = $bloco['nome'];
                }
            }

            $dias = [
                [1, 12],
                [13, 24],
                [25, (int) $dataFinal->format('d')]
            ];

            $reservas = Reserva::getReservas($request->get('condominio_id'), $dataInicial, $dataFinal);

            $reservasExcel = [];
            foreach ($reservas as $reserva) {
                $dia = (int) explode('/', $reserva->data)[0];
                $recursoId = $reserva->recurso_id;

                $bloco = '';
                if ($isConfigBlocosDefined) {
                    $bloco = (int) substr($reserva->unidade, 0, 2);
                    $bloco = ($bloco !== 0 && isset($blocosLetras[$bloco-1])) ? "{$blocosLetras[$bloco-1]}-" : "{$bloco}-";
                }

                $reservasExcel["{$recursoId}-{$dia}"] = "{$bloco}{$reserva->unidade}";
            }

            $excel = new Spreadsheet();

            $style = [
                'alignment' => [
                    'vertical' => \PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_TOP,
                    'horizontal' => \PhpOffice\PhpSpreadsheet\Style\Alignment::HORIZONTAL_CENTER,
                ]
            ];

            $excel->setActiveSheetIndex(0);

            // Global styles
            $excel->getDefaultStyle()->applyFromArray($style);
            $excel->getActiveSheet()->getDefaultRowDimension()->setRowHeight(40);
            $excel->getActiveSheet()->mergeCells('A1:M1');
            $excel->getActiveSheet()->mergeCells('A2:M2');

            $excel->getActiveSheet()->SetCellValue('A1', $condominio->nome);
            $excel->getActiveSheet()->getStyle('A1')->getFont()->setSize(16);
            $excel->getActiveSheet()->getStyle('A1')->getFont()->setBold(true);
            $excel->getActiveSheet()->getStyle('A1:M1')->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
            $excel->getActiveSheet()->getStyle('A1:M1')->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);
            $excel->getActiveSheet()->getColumnDimension('A')->setWidth(25);

            foreach(range('B', 'M') as $letter) {
                $excel->getActiveSheet()->getColumnDimension($letter)->setWidth(10);
            }

            $excel->getActiveSheet()->SetCellValue('A2', 'Calendário de reservas - ' . $dataInicial->format('d/m/Y') . ' à ' . $dataFinal->format('d/m/Y'));
            $excel->getActiveSheet()->getStyle('A2')->getFont()->setSize(16);
            $excel->getActiveSheet()->getStyle('A2')->getFont()->setBold(true);
            $excel->getActiveSheet()->getStyle('A2:M2')->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
            $excel->getActiveSheet()->getStyle('A2:M2')->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);;

            $linhaInicial = 3;

            foreach ($dias as $dia) {
                $colunaInicial = 2;
                $excel->getActiveSheet()->setCellValueByColumnAndRow(1, $linhaInicial, 'Ambiente');
                $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getFont()->setSize(16);
                $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getFont()->setBold(true);
                $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
                $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);

                for ($i = $dia[0]; $i <= $dia[1]; $i++) {
                    $excel->getActiveSheet()->setCellValueByColumnAndRow($colunaInicial, $linhaInicial, $i);
                    $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getFont()->setSize(16);
                    $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getFont()->setBold(true);
                    $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
                    $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);
                    $colunaInicial++;
                }

                $linhaInicial++;

                foreach ($recursos as $recurso) {
                    $excel->getActiveSheet()->setCellValueByColumnAndRow(1, $linhaInicial, $recurso->nome);
                    $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getFont()->setSize(16);
                    $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);
                    $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);
                    $excel->getActiveSheet()->getStyleByColumnAndRow(1, $linhaInicial)->getAlignment()->setWrapText(true);
                    $colunaInicial = 2;

                    for ($i = $dia[0]; $i <= $dia[1]; $i++) {
                        $key = "{$recurso->id}-{$i}";
                        if (array_key_exists($key, $reservasExcel)) {
                            $excel->getActiveSheet()->setCellValueByColumnAndRow($colunaInicial, $linhaInicial, $reservasExcel[$key]);
                            $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getFont()->setSize(16);
                            $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getAlignment()->setVertical(\PhpOffice\PhpSpreadsheet\Style\Alignment::VERTICAL_CENTER);
                        }
                        $excel->getActiveSheet()->getStyleByColumnAndRow($colunaInicial, $linhaInicial)->getBorders()->getAllBorders()->setBorderStyle(\PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN);

                        $colunaInicial++;
                    }
                    $linhaInicial++;
                }
            }

            $excel->createSheet();
            $reader = new Xlsx($excel);

            ob_end_clean();
            ob_start();
            $reader->save('php://output');
            $excelData = ob_get_contents();
            ob_end_clean();

            return response()->json([
                'error' => false,
                'arquivo' => "data:application/vnd.ms-excel;base64,".base64_encode($excelData),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ], 500);
        }
    }

    public function downloadReservasCalendario(Request $request)
    {
        try {
            if($request->get('data') === null)
                throw new \Exception('Data não informada.');

            if($request->get('condominio_id') === null)
                throw new \Exception('Condomínio não informado.');

            $condominio = Condominio::find($request->get('condominio_id'));

            if (!$condominio) {
                throw new \Exception('Condomínio não encontrado.');
            }

            $recursos = $condominio->recursos()->orderBy('nome', 'asc')->get();

            $dataInicial = \DateTime::createFromFormat('d/m/Y', '01/' . $request->get('data'));
            $dataInicial->setTime(0, 0, 0);
            $dataFinal = clone $dataInicial;
            $dataFinal->modify('last day of this month');

            $excelFile = RelatorioManager::generateRelatorioCalendario($condominio, $recursos, $dataInicial, $dataFinal);

            return response()->json([
                'arquivo' => $excelFile
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ], 500);
        }
}

    public function despesas(Request $request)
    {
        try {
            if($request->get('data') === null)
                throw new \Exception('Data não informada.');

            if($request->get('condominio_id') === null)
                throw new \Exception('Condomínio não informado.');

            $competencia = \DateTime::createFromFormat('d/m/Y', '01/' . $request->get('data'));
            $competencia->setTime(0, 0, 0);

            $despesas = Despesa::getDespesas($request->get('condominio_id'), $competencia);
            $despesas['competencia'] = $competencia->format('m/Y');
            $despesas['emissao'] = (new \DateTime)->format('d/m/Y');

            $pdf = \PDF::loadView('relatorios.despesas', $despesas);
            return $pdf->output();

        } catch (\Exception $e) {
            return response()->json([
                'error' => true,
                'msg' => $e->getMessage()
            ], 500);
        }
    }
}
