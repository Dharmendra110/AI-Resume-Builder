const calculateScore = (data)=>{
  let total = 0;
  let filled = 0;

  const check = (val)=>{
    total++;
    if(val && val !== "") filled++;
  };

  Object.values(data.personalInfo).forEach(check);

  data.education.forEach((edu)=>{
    Object.values(edu).forEach(check);
  });

  data.experience.forEach((exp)=>{
    Object.values(exp).forEach(check);
  });

  data.projects.forEach((proj)=>{
    Object.values(proj).forEach(check);
  });

  Object.values(data.skills).forEach((arr)=>{
    total++;
    if(arr.length>0) filled++;
  });

  return Math.round((filled/total)*100);
};

export default calculateScore;
