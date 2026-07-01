<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class BaseModel extends Model
{

    public static function setFields($model, $fields)
    {
        foreach($fields as $field => $value) {
            $model->$field = $value;
        }
        return $model;
    }

    public static function readFileTxt($file)
    {
        $fp = fopen($file, 'rb');

        while(($line = fgets($fp)) !== false) {
            yield $line;
        }

        fclose($fp);
    }

    public static function insertOrUpdate(array $rows)
    {
        $table = DB::getTablePrefix() . with(new self)->getTable();

        $first = reset($rows);

        $columns = implode(',',
            array_map(function ($value) {
                return "$value";
            }, array_keys($first))
        );

        $values = implode(',', array_map(function ($row) {
                return '(' . implode(',',
                        array_map(function ($value) {
                            return '"' . str_replace('"', '""', $value) . '"';
                        }, $row)
                    ) . ')';
            }, $rows)
        );

        $updates = implode(',',
            array_map(function ($value) {
                return "$value = VALUES($value)";
            }, array_keys($first))
        );

        $sql = "INSERT INTO {$table}({$columns}) VALUES {$values} ON DUPLICATE KEY UPDATE {$updates}";

        return $sql;
    }

}