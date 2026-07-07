<?php

namespace App\Managers;

use App\Models\Condominio;
use App\Models\Reserva;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class RelatorioManager
{

    public static function generateRelatorioCalendario (
        Condominio $condominio,
        $recursos,
        \DateTime $dataInicial,
        \DateTime $dataFinal
    )
    {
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

            $reservas = Reserva::getReservas($condominio->id, $dataInicial, $dataFinal);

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

            $fileName = 'excel/reservas_calendario_' . uniqid() . '.xlsx' ;

            $writer = new Xlsx($excel);
            $writer->save($fileName);

            return $fileName;
    }

}