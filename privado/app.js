document.addEventListener("DOMContentLoaded", () => {
    const linksNavegacao = document.querySelectorAll(".nav-link");
    const secoes = document.querySelectorAll(".secao-painel");
  
    // Dados para preencher os <select> dos formulários
    let dadosFormularios = {
      clientes: [],
      veterinarios: [],
      animais: [],
    };
  
    // --- Funções de API ---
    async function fetchData(url) {
      try {
        const response = await fetch(url);
        if (!response.ok) {
          if (response.status === 401) {
            window.location.href = "/publico/index.html"; // Redireciona se não estiver logado
          }
          throw new Error(`Erro na API: ${response.statusText}`);
        }
        return await response.json();
      } catch (error) {
        console.error(`Falha ao buscar dados de ${url}:`, error);
      }
    }
  
    async function postData(url, data) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error(`Erro na API: ${response.statusText}`);
        }
        return await response.json();
      } catch (error) {
        console.error(`Falha ao enviar dados para ${url}:`, error);
      }
    }
  
    // --- Funções de Navegação ---
    function mostrarSecao(idSecao) {
      secoes.forEach((secao) => {
        secao.classList.remove("ativa");
      });
      document.getElementById(idSecao).classList.add("ativa");
  
      // Carrega os dados da seção clicada
      switch (idSecao) {
        case "secao-consultas":
          carregarConsultas();
          break;
        case "secao-clientes":
          carregarClientes();
          break;
        case "secao-animais":
          carregarAnimais();
          break;
        case "secao-veterinarios":
          carregarVeterinarios();
          break;
      }
    }
  
    linksNavegacao.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const idAlvo = e.target.getAttribute("data-target");
        mostrarSecao(idAlvo);
      });
    });
  
    // --- Funções de Carregamento de Dados ---
  
    async function carregarDadosFormularios() {
      const data = await fetchData("/api/dados-formularios");
      if (data) {
        dadosFormularios = data;
        preencherSelect(
          "consulta-animal",
          dadosFormularios.animais,
          "id_animal",
          "nome"
        );
        preencherSelect(
          "consulta-vet",
          dadosFormularios.veterinarios,
          "id_veterinario",
          "nome"
        );
        preencherSelect(
          "animal-cliente",
          dadosFormularios.clientes,
          "id_cliente",
          "nome"
        );
      }
    }
  
    function preencherSelect(idSelect, dados, valorKey, textoKey) {
      const select = document.getElementById(idSelect);
      select.innerHTML = '<option value="">Selecione...</option>'; // Opção padrão
      dados.forEach((item) => {
        const option = document.createElement("option");
        option.value = item[valorKey];
        option.textContent = item[textoKey];
        select.appendChild(option);
      });
    }
  
    async function carregarConsultas() {
      const consultas = await fetchData("/api/consultas");
      const tabelaBody = document.querySelector("#tabela-consultas tbody");
      tabelaBody.innerHTML = "";
      if (!consultas || consultas.length === 0) {
        tabelaBody.innerHTML =
          '<tr><td colspan="5">Nenhuma consulta encontrada.</td></tr>';
        return;
      }
      consultas.forEach((c) => {
        const dataFormatada = new Date(c.data_consulta).toLocaleDateString("pt-BR", {timeZone: 'UTC'});
        tabelaBody.innerHTML += `
          <tr>
            <td>${dataFormatada}</td>
            <td>${c.hora_consulta}</td>
            <td>${c.nome_animal}</td>
            <td>${c.nome_veterinario}</td>
            <td>${c.observacoes || ""}</td>
          </tr>
        `;
      });
    }
  
    async function carregarClientes() {
      const clientes = await fetchData("/api/clientes");
      const tabelaBody = document.querySelector("#tabela-clientes tbody");
      tabelaBody.innerHTML = "";
      if (!clientes || clientes.length === 0) {
        tabelaBody.innerHTML =
          '<tr><td colspan="4">Nenhum cliente encontrado.</td></tr>';
        return;
      }
      clientes.forEach((c) => {
        tabelaBody.innerHTML += `
          <tr>
            <td>${c.nome}</td>
            <td>${c.telefone || ""}</td>
            <td>${c.email || ""}</td>
            <td>${c.endereco || ""}</td>
          </tr>
        `;
      });
    }
  
    async function carregarAnimais() {
      const animais = await fetchData("/api/animais");
      const tabelaBody = document.querySelector("#tabela-animais tbody");
      tabelaBody.innerHTML = "";
       if (!animais || animais.length === 0) {
        tabelaBody.innerHTML =
          '<tr><td colspan="5">Nenhum animal encontrado.</td></tr>';
        return;
      }
      animais.forEach((a) => {
        tabelaBody.innerHTML += `
          <tr>
            <td>${a.nome}</td>
            <td>${a.especie}</td>
            <td>${a.raca || ""}</td>
            <td>${a.idade || ""}</td>
            <td>${a.nome_cliente}</td>
          </tr>
        `;
      });
    }
  
    async function carregarVeterinarios() {
      const vets = await fetchData("/api/veterinarios");
      const tabelaBody = document.querySelector("#tabela-veterinarios tbody");
      tabelaBody.innerHTML = "";
      if (!vets || vets.length === 0) {
        tabelaBody.innerHTML =
          '<tr><td colspan="3">Nenhum veterinário encontrado.</td></tr>';
        return;
      }
      vets.forEach((v) => {
        tabelaBody.innerHTML += `
          <tr>
            <td>${v.nome}</td>
            <td>${v.crmv}</td>
            <td>${v.especialidade || ""}</td>
          </tr>
        `;
      });
    }
  
    // --- Funções de Formulário ---
  
    function setupFormulario(btnAbrirId, formId, btnCancelarId, formElementId, submitCallback) {
      const btnAbrir = document.getElementById(btnAbrirId);
      const formContainer = document.getElementById(formId);
      const btnCancelar = document.getElementById(btnCancelarId);
      const form = document.getElementById(formElementId);
  
      btnAbrir.addEventListener("click", () => {
        form.reset(); // Limpa o formulário
        formContainer.style.display = "block";
      });
  
      btnCancelar.addEventListener("click", () => {
        formContainer.style.display = "none";
      });
  
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await submitCallback(form);
        formContainer.style.display = "none";
      });
    }
  
    // Submit Handlers
    async function submitCliente() {
      const data = {
        nome: document.getElementById("cliente-nome").value,
        telefone: document.getElementById("cliente-telefone").value,
        email: document.getElementById("cliente-email").value,
        endereco: document.getElementById("cliente-endereco").value,
      };
      await postData("/api/clientes", data);
      await carregarClientes();
      await carregarDadosFormularios(); // Atualiza lista de clientes para outros forms
    }
  
    async function submitVeterinario() {
       const data = {
        nome: document.getElementById("vet-nome").value,
        crmv: document.getElementById("vet-crmv").value,
        especialidade: document.getElementById("vet-especialidade").value,
      };
      await postData("/api/veterinarios", data);
      await carregarVeterinarios();
      await carregarDadosFormularios(); // Atualiza lista de vets
    }
  
    async function submitAnimal() {
       const data = {
        nome: document.getElementById("animal-nome").value,
        especie: document.getElementById("animal-especie").value,
        raca: document.getElementById("animal-raca").value,
        idade: document.getElementById("animal-idade").value,
        id_cliente: document.getElementById("animal-cliente").value,
      };
      await postData("/api/animais", data);
      await carregarAnimais();
      await carregarDadosFormularios(); // Atualiza lista de animais
    }
  
    async function submitConsulta() {
       const data = {
        data_consulta: document.getElementById("consulta-data").value,
        hora_consulta: document.getElementById("consulta-hora").value,
        id_animal: document.getElementById("consulta-animal").value,
        id_veterinario: document.getElementById("consulta-vet").value,
        observacoes: document.getElementById("consulta-obs").value,
      };
      await postData("/api/consultas", data);
      await carregarConsultas();
    }
  
  
    // --- Inicialização ---
  
    // Configura todos os formulários
    setupFormulario("btn-novo-cliente", "formulario-novo-cliente", "btn-cancelar-cliente", "form-cliente", submitCliente);
    setupFormulario("btn-novo-veterinario", "formulario-novo-veterinario", "btn-cancelar-vet", "form-veterinario", submitVeterinario);
    setupFormulario("btn-novo-animal", "formulario-novo-animal", "btn-cancelar-animal", "form-animal", submitAnimal);
    setupFormulario("btn-nova-consulta", "formulario-nova-consulta", "btn-cancelar-consulta", "form-consulta", submitConsulta);
  
  
    // Carrega dados iniciais
    carregarDadosFormularios();
    mostrarSecao("secao-consultas"); // Começa mostrando as consultas
  });