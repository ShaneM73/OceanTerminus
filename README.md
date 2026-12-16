# The Ocean Terminus · 海之终站

**English** · [中文](#海之终站)

An explorable, anime-style 3D scene of a small seaside railway station, where a retro electric train runs on rails submerged in a clear, shallow sea. Everything is modelled and shaded procedurally and ships as **one self-contained HTML file** that runs offline.

**▶ Launch: <https://shanem73.github.io/OceanTerminus/>**

![Afternoon at the Ocean Terminus](docs/afternoon.jpg)

| Dusk | Starry night |
| --- | --- |
| ![The train heading for the horizon at dusk](docs/dusk.jpg) | ![The train at the platform under the stars](docs/night.jpg) |
| **Blue hour** | **On the platform** |
| ![Aerial view at blue hour](docs/blue-hour.jpg) | ![Under the platform canopy](docs/platform.jpg) |

## What is in the scene

- **The sea** — a custom water shader with refraction, planar reflection, depth-based absorption, animated caustics, shoreline foam, the train's wake and rain ripples. The rails, sleepers, ballast and sand ripples stay visible under the surface.
- **The train** — a two-car jade-and-ivory electric train with brass window frames, a pantograph, turning wheelsets and a full interior. It arrives, brakes, stops, opens and closes its doors, departs and returns on its own, throwing spray from the wheels.
- **The station** — a tiled station house, a verdigris platform canopy on timber trusses, a clock that shows your system time, a coffee window, travel posters, a vending machine, a post box, luggage, wind chimes, flower baskets, and a cat watching the sea.
- **The surroundings** — six cherry trees with falling and floating petals, grass and wildflowers, rocks, a torii standing in the sea, a lighthouse island, sailboats, gulls, cumulus clouds and pale blue mountains.
- **Time of day** — clear afternoon, romantic dusk, blue hour, starry night and misty drizzle. By default the scene flows from one to the next, with sky, water, light and lamps changing together.

## Controls

The scene opens on an automatic cinematic sequence. Drag anywhere to take over the camera.

| Key | Action |
| --- | --- |
| `1` – `7` | Camera: Cinematic, Seaside, Platform, Stroll, Follow Train, Carriage, Aerial |
| `W` `A` `S` `D` / arrow keys | Move in Stroll mode (drag to look around) |
| `T` | Next time of day |
| `H` | Photo mode: hide or show the interface |
| `P` | Save the current frame as a PNG |
| `M` | Ambient sound on or off |
| `F` | Fullscreen |
| `L` | Interface language: English / 中文 |

In the free cameras, drag to orbit, scroll to zoom and right-drag to pan. The interface is in English by default; the choice of language is remembered, and `#zh` or `#en` at the end of the address forces one. Signs inside the scene are in Chinese with English.

## Run it offline

Download [`index.html`](index.html) and open it in a browser with WebGL 2. It needs no server, network connection or installation; three.js is embedded in the file.

The scene is heavy for integrated graphics. The page lowers its render resolution on its own when the frame rate drops.

## Build from source

```bash
npm install
npm run build      # writes index.html
```

`build.mjs` bundles three.js r170 and the few addons used (OrbitControls, EffectComposer, UnrealBloomPass, RoundedBoxGeometry) with esbuild, concatenates the numbered files in `src/` and inlines both into `src/template.html`.

| File | Contents |
| --- | --- |
| `src/00_core.js` | Language strings, noise, procedural textures, geometry helpers |
| `src/10_env.js` | Time-of-day presets, sky and cloud shader, lights, environment map |
| `src/20_water.js` | Terrain, water shader, refraction and reflection passes, wake |
| `src/30_track.js` | Rails, sleepers, catenary, torii, signals |
| `src/40_train.js` | Train model, timetable state machine, doors, spray |
| `src/50_station.js` | Platform, canopy, station house and props |
| `src/60_nature.js` | Cherry trees, petals, grass, rocks, islands, lighthouse, boats, gulls |
| `src/70_fx.js` | Rain, bloom, tone mapping and colour grading |
| `src/80_camera_ui.js` | Cameras, cinematic shots, sound, interface |
| `src/90_main.js` | Start-up and render loop |

## License

[MIT](LICENSE). The built `index.html` embeds [three.js](https://threejs.org/), which is also MIT-licensed.

---

# 海之终站

[English](#the-ocean-terminus--海之终站) · **中文**

一个可以自由探索的日式二次元风格 3D 场景：海边的小车站，复古电车行驶在浸没于清澈浅海中的铁轨上。所有模型与着色均为程序化生成，最终是**一个完整、可离线运行的 HTML 文件**。

**▶ 在线体验：<https://shanem73.github.io/OceanTerminus/>**

![界面](docs/interface.jpg)

## 场景内容

- **海洋**：自定义水面着色器，包含折射、平面反射、随深度变化的吸收、动态焦散、岸边泡沫、列车尾迹和雨滴涟漪；水下的铁轨、枕木、道床和沙纹清晰可见。
- **列车**：两节翡翠绿与象牙白的复古电车，带黄铜窗框、受电弓、转动的轮对和完整内饰；会自动进站、减速、停靠、开关车门、离站并往返运行，车轮带起水花。
- **车站**：瓦顶站舍、铜绿色雨棚与木桁架、按系统时间走的挂钟、咖啡窗口、旅行海报、自动贩卖机、邮筒、旅行箱、风铃、花篮，还有一只看海的猫。
- **环境**：六棵樱花树与飘落、漂浮的花瓣，草地与野花、礁石、立在海中的鸟居、灯塔岛、帆船、海鸟、积云和淡蓝远山。
- **时光**：晴朗午后、浪漫黄昏、蓝调时分、繁星之夜、朦胧细雨。默认自动流转，天空、海水、光照与灯光同步变化。

## 操作

打开后默认播放自动电影运镜，拖动画面即可接管镜头。

| 按键 | 功能 |
| --- | --- |
| `1` – `7` | 镜头：电影运镜、海上远望、站台、漫步、列车跟随、车厢观景、鸟瞰 |
| `W` `A` `S` `D` / 方向键 | 漫步模式下移动（拖动环视） |
| `T` | 切换到下一个时光 |
| `H` | 摄影模式：隐藏或显示界面 |
| `P` | 把当前画面保存为 PNG |
| `M` | 开关环境音 |
| `F` | 全屏 |
| `L` | 界面语言：English / 中文 |

自由视角下，拖动旋转、滚轮缩放、右键拖动平移。界面默认英文，语言选择会被记住；在地址末尾加 `#zh` 或 `#en` 可以强制指定。场景里的招牌固定为中文配英文。

## 离线运行

下载 [`index.html`](index.html)，用支持 WebGL 2 的浏览器打开即可。不需要服务器、网络或安装，three.js 已内嵌在文件中。

场景对集成显卡负担较重；帧率下降时页面会自动降低渲染分辨率。

## 从源码构建

```bash
npm install
npm run build      # 生成 index.html
```

`build.mjs` 用 esbuild 打包 three.js r170 及用到的几个扩展，再把 `src/` 中按编号排列的文件依次拼接，一并内嵌到 `src/template.html`。各源文件的分工见上方英文部分的表格。

## 许可

[MIT](LICENSE)。构建出的 `index.html` 内嵌了同为 MIT 许可的 [three.js](https://threejs.org/)。
