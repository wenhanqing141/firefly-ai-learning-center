// These classroom activities run locally in the gallery preview.
(() => {
  if (!document.body.classList.contains('square-page')) return;
  const covers = window.learningCatalog.covers;
  const items = [
    {
      id:'ship-displacement', title:'货船排水量估算', subject:'物理', category:'虚拟仿真', cover:covers[6],
      sub:'调节货船排开的淡水体积，观察浮力怎样随之变化',
      model:{prompt:'货船静止漂浮在淡水中。取水的密度为 1000 kg/m³，重力加速度为 10 m/s²。', label:'排水体积', unit:'m³', min:10, max:100, step:5, initial:40,
        result:v=>'浮力 '+(10*v)+' kN', rule:'浮力等于排开水的重量。每多排开 1 m³ 淡水，浮力增加 10 kN。'}
    },
    {
      id:'red-cliffs-reading', title:'《赤壁赋》景情对读', subject:'语文', category:'交互课件', cover:covers[7],
      sub:'从江面、月色和箫声中辨认作者的情绪变化',
      questions:[
        {prompt:'“清风徐来，水波不兴”写出了怎样的泛舟感受？', choices:['闲适舒展','紧张迫切','悲愤难平'], answer:0, why:'“徐来”和“不兴”写出了清风与平静的水面，衬出游赏时的闲适。'},
        {prompt:'“如怨如慕，如泣如诉”借什么声音带出情绪转折？', choices:['江水拍岸','客人吹箫','船夫击桨'], answer:1, why:'客人的洞箫声如泣如诉，使泛舟的欢乐转向悲意。'}
      ]
    },
    {
      id:'car-acceleration', title:'汽车加速实验', subject:'物理', category:'虚拟仿真', cover:covers[9],
      sub:'改变加速时间，对比汽车的瞬时速度与行驶距离',
      model:{prompt:'汽车从静止出发，沿直线以 2 m/s² 的加速度行驶。把时间从 2 秒改到 4 秒，看看两个读数怎么变。', label:'加速时间', unit:'s', min:0, max:10, step:1, initial:2,
        result:t=>'速度 '+2*t+' m/s · 路程 '+t*t+' m', rule:'速度 v = at，路程 s = at²/2。时间加倍，速度加倍，路程变为四倍。'}
    },
    {
      id:'leaf-lab', title:'叶片实验对照组', subject:'生物学', category:'交互课件', cover:covers[10],
      sub:'选择实验条件，判断怎样检验光照对叶片淀粉形成的影响',
      questions:[
        {prompt:'探究光照的作用，应怎样设置对照？', choices:['一盆浇水，另一盆不浇水','同一叶片一半遮光，一半见光','一种植物放窗边，另一种放室外'], answer:1, why:'同一叶片做部分遮光，可以尽量保持其他条件一致。'},
        {prompt:'经过暗处理、遮光对照、光照和脱色后，用什么检验叶片中的淀粉？', choices:['清水','食盐水','碘液'], answer:2, why:'淀粉遇碘呈蓝色，可以比较遮光部位和见光部位的显色情况。'}
      ]
    },
    {
      id:'coastal-wind', title:'海陆风方向判断', subject:'地理', category:'交互课件', cover:covers[11],
      sub:'比较白天与夜间的海陆温差，判断近地面的风向',
      questions:[
        {prompt:'晴朗白天，陆地比海面升温快，典型海风吹向哪里？', choices:['从陆地吹向海洋','从海洋吹向陆地','沿着海岸线吹'], answer:1, why:'陆地上方的空气受热上升，近地面较凉的海上空气向陆地补充。'},
        {prompt:'夜间陆地降温更快，典型的近地面环流会怎样变化？', choices:['风从陆地吹向海洋','风从海洋吹向陆地','海陆间没有温差'], answer:0, why:'夜间海面相对较暖，近地面空气从较冷的陆地流向海面。'}
      ]
    },
    {
      id:'pendulum-period', title:'单摆周期实验', subject:'物理', category:'虚拟仿真', cover:'{{asset:original/pendulum.webp}}',
      sub:'调节摆长，比较摆长变为四倍前后的周期',
      model:{prompt:'在小摆角、忽略阻力的条件下，取 g = 9.8 m/s²。比较 25 cm 和 100 cm 两种摆长。', label:'摆长', unit:'cm', min:10, max:150, step:5, initial:25,
        result:cm=>'周期约 '+(2*Math.PI*Math.sqrt(cm/100/9.8)).toFixed(2)+' s', rule:'T = 2π√(L/g)，其中 L 以米计。摆长变为四倍，周期变为两倍。'}
    },
    {
      id:'cloud-metaphors', title:'火烧云比喻辨读', subject:'语文', category:'交互课件', cover:'{{asset:art/sunset-clouds.webp}}',
      sub:'比较两组写云的句子，辨认颜色和形状的描写',
      questions:[
        {prompt:'“天边的云像一匹扬起前蹄的马。”这句话主要写什么？', choices:['云的温度','云的颜色','云的形状'], answer:2, why:'“扬起前蹄的马”让读者想象云的轮廓和姿态。'},
        {prompt:'哪句话借助比喻写出了云的颜色？', choices:['云缓缓向东移动','西边的云红得像熟透的柿子','云散开了'], answer:1, why:'熟透的柿子有鲜明的红色，能帮助读者想象云彩的色泽。'}
      ]
    },
    {
      id:'campus-electricity', title:'教室节电计算器', subject:'数学', category:'网页应用', cover:'{{asset:original/campus.webp}}',
      sub:'调整每天少开灯的时长，估算一个教学月节省的电量',
      model:{prompt:'一间教室有 20 盏 30 W 的灯。按每月上课 20 天计算，提前关灯能节约多少电？', label:'每天少开灯', unit:'分钟', min:0, max:60, step:5, initial:15,
        result:minutes=>'每月节电 '+Number((0.6*minutes/60*20).toFixed(1))+' kWh', rule:'总功率为 0.6 kW。节约的电量等于总功率乘以每天少用的小时数，再乘以 20 天。'}
    },
    {
      id:'travel-english', title:'旅行英语情境练习', subject:'英语', category:'网页应用', cover:'{{asset:art/journey.webp}}',
      sub:'在问路和购票场景中，选择合适的英语表达',
      questions:[
        {prompt:'在陌生城市想询问车站位置，你会怎么说？', choices:['How old is the station?','How can I get to the station?','How long is the train?'], answer:1, why:'“How can I get to …?” 用来询问去某地的路线。'},
        {prompt:'售票员问 “Single or return?”，你需要一张往返票。', choices:['A return ticket, please.','A single ticket, please.','On platform two.'], answer:0, why:'return ticket 指往返票，single ticket 指单程票。'}
      ]
    },
    {
      id:'nautical-distance', title:'航线里程换算', subject:'数学', category:'网页应用', cover:'{{asset:art/ocean-liner.webp}}',
      sub:'把海图上的海里换算成千米，比较不同航线的实际长度',
      model:{prompt:'海图用海里标注航程。试着把 10 海里和 25 海里的航线换算成千米。', label:'航线长度', unit:'海里', min:1, max:100, step:1, initial:10,
        result:miles=>'航程 '+Number((miles*1.852).toFixed(3))+' km', rule:'1 海里等于 1.852 千米。航线长度翻倍，换算出的千米数也翻倍。'}
    }
  ];

  function element(tag, name, text) {
    const node = document.createElement(tag);
    node.className = name;
    if (text) node.textContent = text;
    return node;
  }

  function explorer(model) {
    const box = element('div', 'square-activity');
    const label = element('label', 'activity-parameter');
    const caption = element('span', '');
    const slider = document.createElement('input');
    Object.assign(slider, {type:'range', min:model.min, max:model.max, step:model.step, value:model.initial});
    slider.setAttribute('aria-label', model.label);
    const output = element('output', 'activity-result');
    function update() {
      const value = Number(slider.value);
      caption.textContent = model.label+' · '+value+' '+model.unit;
      slider.setAttribute('aria-valuetext', value+' '+model.unit);
      output.textContent = model.result(value);
    }
    slider.oninput = update;
    update();
    label.append(caption, slider);
    box.append(element('p', '', model.prompt), label, output, element('p', 'activity-note', model.rule));
    return box;
  }

  function exercise(questions) {
    const box = element('div', 'square-activity');
    let index = 0;
    function draw() {
      const q = questions[index];
      const prompt = element('h3', '', q.prompt);
      prompt.tabIndex = -1;
      const options = element('div', 'options');
      const feedback = element('p', 'activity-note');
      feedback.setAttribute('role','status');
      const next = element('button', 'pill', index+1 === questions.length ? '再练一次' : '下一题');
      next.hidden = true;
      next.onclick = () => {
        index = (index+1) % questions.length;
        draw().focus();
      };
      q.choices.forEach((text, i) => {
        const button = element('button', '', text);
        button.onclick = () => {
          const correct = i === q.answer;
          button.className = correct ? 'right' : 'miss';
          feedback.textContent = correct ? '答对了！'+q.why : '再想一想，可以重新选择。';
          if (correct) {
            for (const choice of options.children) choice.disabled = true;
            next.hidden = false;
            next.focus();
          }
        };
        options.append(button);
      });
      box.replaceChildren(element('p', 'activity-note', '第 '+(index+1)+' 题 / '+questions.length), prompt, options, feedback, next);
      return prompt;
    }
    draw();
    return box;
  }

  window.squareExamples = {items, render:item => item.model ? explorer(item.model) : exercise(item.questions)};
})();
