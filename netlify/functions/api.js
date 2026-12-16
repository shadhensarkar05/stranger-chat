exports.handler = async (event, context) => {
  const path = event.path.replace(/\/\.netlify\/functions\/api/, '');

  if (path === '/health') {
    return {
      statusCode: 200,
      body: JSON.stringify({ status: 'ok', source: 'netlify-function' })
    };
  }

  return {
    statusCode: 404,
    body: JSON.stringify({ message: 'Not Found' })
  };
};
