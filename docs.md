# 1. 请求天气 API

- 请求方式

```bash
curl --location --request POST 'https://fptrczk2tg.coze.site/run' \
  --header 'Authorization: Bearer <YOUR_TOKEN>' \
  --header 'Content-Type: application/json' \
  --data '{"city_name":""}'
```

- 返回值

```json
Logging configured: file=/app/work/logs/bypass/app.log, max_bytes=104857600, backup_count=5
Adding job tentatively -- it will be properly scheduled when the scheduler starts
Added job "PromptCache._refresh_all_prompts" to job store "default"
Scheduler started
Start HTTP Server, Port: 5000, Workers: 1
Will watch for changes in these directories: ['/workspace/projects']
Uvicorn running on http://0.0.0.0:5000 (Press CTRL+C to quit)
Started reloader process [215] using StatReload
Started server process [307]
Waiting for application startup.
Attempting database connection (attempt 1/2)
Database connection established on attempt 1
Memory schema and tables created
AsyncPostgresSaver initialized successfully
Application startup complete.
```


# 2. 生成OOTD

- 请求方式：
```
curl --location --request POST 'https://6cxbwn2hvn.coze.site/run' \
  --header 'Authorization: Bearer <YOUR_TOKEN>' \
  --header 'Content-Type: application/json' \
  --data '{"city":"","gender":"","personal_traits":"","style":""}'
```

- 返回值：
```
Received request for /run: run_id=195ad26a-6684-4f01-addc-e72616f18644, query={}, body={"city":"上海","gender":"女","personal_traits":"身高165cm，体重50kg，皮肤偏白，长发","style":"休闲甜美"}
Starting run with run_id: 195ad26a-6684-4f01-addc-e72616f18644
Workflow started - Run
Node 'weather_query_node' started
Weather query for 上海 completed, info length: 1131
Node 'weather_query_node' ended
Node 'outfit_recommendation_node' started
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
HTTP Request: POST https://integration.coze.cn/api/v3/chat/completions "HTTP/1.1 200 OK"
Outfit recommendation generated, length: 2421
Node 'outfit_recommendation_node' ended
Node 'outfit_image_gen_node' started
Generated 3 / 3 outfit images
Node 'outfit_image_gen_node' ended
Workflow completed - success (ID: 195ad26a-6684-4f01-addc-e72616f18644)
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
127.0.0.1:37662 - "POST /run HTTP/1.1" 200 OK
Received request for /run: run_id=7696c864-3bb3-48fa-b007-2e69991f7efb, query={}, body={"city":"东莞","gender":"男","personal_traits":"身高175cm，体重72kg，短发，戴眼镜，青年","style":"休闲"}
Starting run with run_id: 7696c864-3bb3-48fa-b007-2e69991f7efb
Workflow started - Run
Node 'weather_query_node' started
Weather query for 东莞 completed, info length: 915
Node 'weather_query_node' ended
Node 'outfit_recommendation_node' started
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
HTTP Request: POST https://integration.coze.cn/api/v3/chat/completions "HTTP/1.1 200 OK"
Outfit recommendation generated, length: 2079
Node 'outfit_recommendation_node' ended
Node 'outfit_image_gen_node' started
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
Generated 3 / 3 outfit images
Node 'outfit_image_gen_node' ended
Workflow completed - success (ID: 7696c864-3bb3-48fa-b007-2e69991f7efb)
HTTP Request: POST https://api.coze.cn/v1/loop/traces/ingest "HTTP/1.1 200 OK"
127.0.0.1:45606 - "POST /run HTTP/1.1" 200 OK
```