<template>
  <!-- 课程列表容器 -->
  <div class="course-list">
    <!-- 课程列表渲染部分 -->
    <div class="courses">
      <!-- 课程项渲染部分 -->
      <div
        v-for="course in courses"
        :key="course.id"
        @click="selectCourse(course)"
        :style="{
          'background-image': 'url(' + course.url + ')',
          'background-size': 'cover',
        }"
        class="course"
      >
        <!-- 课程名称 -->
        <div class="course-name">{{ course.name }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "CourseList",
  data() {
    return {
      courses: [
      {
          id: 1,
          name: "用图形法证明勾股定理",
          title: "PythagoreanTheorem",
          description: "在平面上画出一个直角三角形，然后在三角形的三条边上分别画出正方形，将两个小正方形通过旋转、平移、缩放等操作，放到大正方形中，证明勾股定理",
          url: require("../../public/images/example/PythagoreanTheorem.png"),
        },
        {
          id: 2,
          name: "计算两个曲线的交点",
          title: "FunctionCurve",
          description: "在平面上画出函数y=x^2的曲线，和y=x+1的曲线，让这两条曲线相交",
          url: require("../../public/images/example/FunctionCurve.png"),
        },
        {
          id: 3,
          name: "正弦函数与单位圆的关系",
          title: "SineCurveUnitCircle",
          description: "在平面上动态画出sin(x)的三角函数图像，还要显示sin(x)函数图像跟单位圆的关系",
          url: require("../../public/images/example/SineCurveUnitCircle.png"),
        },
        {
          id: 4,
          name: "模拟钟摆动态摆动",
          title: "PendulumScene",
          description: "在平面上画出一个小球，一根绳子连着这个小球，然后让这个小球在平面上摆动，像钟摆一样摆动",
          url: require("../../public/images/example/PendulumScene.png"),
        },
        {
          id: 5,
          name: "介绍transformers架构",
          title: "TransformerScene",
          description: "写出对transformers的架构，然后对transformers进行讲解",
          url: require("../../public/images/example/TransformerScene.png"),
        },
        {
          id: 6,
          name: "演示正弦波的傅里叶变换",
          title: "FourierTransformScene",
          description: "在平面上做出一个正弦波，然后对这个正弦波进行傅里叶变换",
          url: require("../../public/images/example/FourierTransformScene.png"),
        },
      ],
    };
  },
  methods: {
    // 选择课程方法
    selectCourse(course) {
      this.$emit("course-selected", course); // 触发课程选择事件
    },
  },
};
</script>

<style scoped>
/* 设置课程列表样式 */
.course-list {
  margin-bottom: 20px;
  margin-left: 20px;
}
/* 设置课程项列表样式 */
.courses {
  display: flex; /* 使用弹性布局使课程项水平排列 */
  flex-wrap: wrap; /* 设置自动换行 */
}
/* 设置课程项样式 */
.course {
  display: flex;
  flex-direction: column; /* 设置主轴方向为垂直 */
  align-items: center; /* 水平居中对齐 */
  padding: 8px;
  padding-top: 30px;
  padding-bottom: 40px;
  border: 2px solid #6060607d;
  border-radius: 15px;
  margin-bottom: 5px;
  margin-right: 8px;
  cursor: pointer;
  width: 29%;
  height: 50px;
}

.course-name {
  font-size: 20px;
  background-color: rgba(128, 128, 128, 0.5);
  margin-top: auto; /* 推到容器的底部 */
  width: 100%; /* 确保宽度填满容器 */
  color: #eee;
}

</style>
