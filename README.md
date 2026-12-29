# Forecast Check · 天气预报复盘

[HF Space](https://huggingface.co/spaces/shengtenghou4/forecast-check) · **[Live demo · 在线体验](https://shengtenghou4-star.github.io/forecast-check/)** · [Download ZIP · 离线包](https://github.com/shengtenghou4-star/forecast-check/releases/download/v0.1.0-rc.1/forecast-check-v0.1.0-rc.1.zip) · [Feedback](https://github.com/shengtenghou4-star/forecast-check/issues)

Compare forecasts with observations. Find the largest errors by city and lead time.

导入气温预报和实测。按城市、提前天数找出误差最大的组合。

**v0.1.0-rc.1 · MIT** · Open `index.html` in a recent desktop browser. No installation, account or network needed for the page. 解压后双击 `index.html`，页面可离线使用。

![Forecast Check preview](preview.png)

## Walkthrough / 体验

Import UTF-8 CSV with the exact header in `example.csv`. Use plain, unquoted, comma-separated values. The date is the observation date (YYYY-MM-DD), lead is 0–999 whole days and both temperatures in a row share C or F. Use decimal points. Limit 10,000 observations and 1 MiB per file. Filter by city and lead. In the example, Luma at lead 1 has MAE 1.50, RMSE 1.58, bias −0.50 °C.

The first valid city/date/lead wins. Missing fields, invalid dates, unrecognized units and inconsistent observations at one city/date are excluded with line numbers. Values convert to Celsius. For residual e = forecast − actual, bias = mean(e), MAE = mean(abs(e)), RMSE = sqrt(mean(e²)). The report includes selected records and exclusions across the file. No imputation. Synthetic data only.

导入与示例表头一致的 UTF-8 简单 CSV。日期为实测日，提前量以天计，同一行单位统一为 C 或 F。按城市、日期、提前天数去重，保留首条有效数据。误差统一按摄氏度计算。JSON 包含当前筛选结果和全表排除记录，分享前注意清理数据。

## Privacy / 隐私

The page stores the selected language locally. The optional usage counter starts off. When enabled, daily counts for opens, actions and exports are kept for 30 UTC calendar days in this browser. Old buckets are pruned on the next read. Enabling counts the current visit. Disable to erase. Usage export contains only totals, version and product ID. No visitor identifiers or analytics server. Workspace contents stay in memory until reload unless you download a file. Browser storage restrictions can block local preferences. Hosting services may keep their own access logs.

页面在本机保存语言偏好。统计默认关闭，开启后仅在当前浏览器保存近 30 个 UTC 日的打开、操作、导出次数。关闭即清除。工作内容不会写入计数器，刷新前请按需导出。

## Build and test / 构建与测试

```sh
python build.py
node test.cjs
```

Python 3.10+, Node.js 22+. Standard libraries only. Edit `core.js`, `ui.js`, `style.css` or `locale.txt`, then rebuild. The tests use synthetic fixtures. For static hosting serve `index.html`. For a Hugging Face static Space, use `hf/README.md` as the Space root README and upload `index.html` alongside it.

Interface languages in translation order: 简体中文, 繁體中文, English, 日本語, 한국어, Español, Français, Deutsch, Português, Русский, العربية. Schema keys, error codes, model names and units remain stable.

