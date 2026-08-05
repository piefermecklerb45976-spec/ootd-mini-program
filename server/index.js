const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Coze API 配置
const COZE_WEATHER_TOKEN = process.env.COZE_WEATHER_TOKEN;
const COZE_OOTD_TOKEN = process.env.COZE_OOTD_TOKEN;
const COZE_WEATHER_API = process.env.COZE_WEATHER_API;
const COZE_OOTD_API = process.env.COZE_OOTD_API;

// Middleware
app.use(cors());
app.use(express.json());

// 健康检查端点
app.get('/', (req, res) => {
  res.send('OOTD Mini Program Server is running');
});

// 天气API端点 - 使用 Coze Code 部署的工作流 API
app.get('/api/weather', async (req, res) => {
  try {
    const { city = '北京' } = req.query;

    if (!COZE_WEATHER_TOKEN || !COZE_WEATHER_API) {
      return res.status(500).json({
        success: false,
        error: '服务器未配置天气 API'
      });
    }

    const response = await axios.post(COZE_WEATHER_API, {
      city_name: city
    }, {
      headers: {
        'Authorization': `Bearer ${COZE_WEATHER_TOKEN}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });

    const result = response.data;
    let weatherList = [];

    // 解析 Coze 返回的 Markdown 格式天气数据
    if (result && result.formatted_weather) {
      const markdown = result.formatted_weather;
      const lines = markdown.split('\n');
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

      for (const line of lines) {
        // 灵活匹配表格行，兼容不同列名和格式
        // 格式: | 2026-08-04 | 雷阵雨转多云 | 34℃ | 25℃ | 西南风2级 |
        // 或:   | 2026-08-04 | 雷阵雨转多云 | 34度 | 25度 | ...
        const match = line.match(/^\|\s*(\d{4}-\d{2}-\d{2})\s*\|\s*([^|]+?)\s*\|\s*(\d+)[℃度]?\s*\|\s*(\d+)[℃度]?\s*\|/);
        if (match) {
          const date = new Date(match[1]);
          const weekday = weekdays[date.getDay()];
          
          weatherList.push({
            predict_date: match[1],
            weather_day: match[2].trim(),
            temp_high: parseInt(match[3]),
            temp_low: parseInt(match[4]),
            humidity: 70,
            weekday: weekday
          });
        }
      }

      // 如果表格解析失败，尝试按行分割解析
      if (weatherList.length === 0) {
        console.warn('Markdown table parsing failed, raw content:');
        console.warn(markdown.substring(0, 500));
      }
    } else {
      console.warn('No formatted_weather in response, raw data:', JSON.stringify(result).substring(0, 300));
    }

    console.log(`Successfully fetched weather data for ${city}, count: ${weatherList.length}`);
    return res.json({
      success: true,
      data: weatherList,
      city: city
    });
  } catch (error) {
    console.error('Weather API Error:', error.message);
    const statusCode = error.response?.status || 500;
    const errorMsg = error.response?.data?.msg || error.message || '获取天气数据失败';
    res.status(statusCode).json({
      success: false,
      error: errorMsg
    });
  }
});

// OOTD生成API端点 - 使用 Coze Code 部署的工作流 API
app.post('/api/generate-ootd', async (req, res) => {
  try {
    const { city, gender, personalTrait, selectedStyle, weather } = req.body;

    if (!city || !gender || !selectedStyle) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      });
    }

    if (!COZE_OOTD_TOKEN || !COZE_OOTD_API) {
      return res.status(500).json({
        success: false,
        error: '服务器未配置 OOTD API'
      });
    }

    // 构建 Coze API 请求参数
    const cozeParams = {
      city,
      gender,
      personal_traits: personalTrait || '',
      style: selectedStyle
    };

    // 如果有天气数据，传递给 Coze API
    if (weather) {
      cozeParams.weather = weather;
    }

    const response = await axios.post(COZE_OOTD_API, cozeParams, {
      headers: {
        'Authorization': `Bearer ${COZE_OOTD_TOKEN}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000
    });

    const result = response.data;
    console.log(`Successfully generated OOTD for ${city}, style: ${selectedStyle}`);

    // 格式化 Coze 返回的数据为前端期望的格式
    const images = [];
    if (result.outfit_image_1_url) images.push(result.outfit_image_1_url);
    if (result.outfit_image_2_url) images.push(result.outfit_image_2_url);
    if (result.outfit_image_3_url) images.push(result.outfit_image_3_url);

    // 解析穿搭建议 JSON 字符串
    let advice = '';
    if (result.outfit_recommendations) {
      try {
        const recommendations = typeof result.outfit_recommendations === 'string'
          ? JSON.parse(result.outfit_recommendations)
          : result.outfit_recommendations;
        if (recommendations.outfits && recommendations.outfits.length > 0) {
          advice = recommendations.outfits.map((outfit, idx) => {
            return `${idx + 1}. ${outfit.name}：${outfit.description}`;
          }).join('\n\n');
        }
      } catch (e) {
        advice = result.outfit_recommendations;
      }
    }

    return res.json({
      success: true,
      data: {
        advice: advice,
        images: images,
        raw: result
      }
    });
  } catch (error) {
    console.error('OOTD Generation Error:', error.message);
    const statusCode = error.response?.status || 500;
    const errorMsg = error.response?.data?.msg || error.message || '生成穿搭建议失败';
    res.status(statusCode).json({
      success: false,
      error: errorMsg
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器已在端口 ${PORT} 上运行`);
  console.log(`天气 API: ${COZE_WEATHER_API ? '已配置' : '未配置'}`);
  console.log(`OOTD API: ${COZE_OOTD_API ? '已配置' : '未配置'}`);
});